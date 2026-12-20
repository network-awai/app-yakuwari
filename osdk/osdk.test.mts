import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  ACTION_BINDINGS,
  CROSS_ONTOLOGY_MODE,
  NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
  NETWORK_EFFECT_MONITOR_COST_CEILING,
  ONTOLOGY_RID,
  WELLBECOMING_NETWORK_EFFECT_SCHEMA,
  type ActionApiName,
} from "./constants.mts";
import { computeValidationDigest, createDomainOsdkRuntime, getSchemaSummary } from "./runtime.mts";

const osdkDir = import.meta.dirname;

describe("network-awai/app-yakuwari Palantir OSDK & Kotoba OaC", () => {
  it("matches compiled ontology IR, generated SDK manifest, and Kotoba OaC companion", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologySha256: string;
      sdkTreeSha256: string;
      fileCount: number;
    };
    const summary = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.ok(manifest.fileCount >= 6);
    assert.ok(summary.objectTypes.length >= 3);
    assert.ok(summary.actionTypes.length >= 3);
    assert.ok(summary.linkTypes.length >= 2);
    assert.equal(summary.kotobaOacPresent, true);

    const oacTxt = readFileSync(join(osdkDir, "ontology.oac.kotoba"), "utf8");
    assert.match(oacTxt, /\(:schema-version "kotoba\/oac\/v1"\)/);

    if (CROSS_ONTOLOGY_MODE) {
      assert.equal(summary.interfaceTypes.length, 0, "Zero duplicate local interfaces in cross-ontology mode");
      assert.ok(summary.importedInterfaceTypes.includes("gov.DomainGovernedArtifact"));
      assert.ok(summary.importedObjectTypes.includes("gov.RepositoryAnchor"));
      assert.ok(summary.crossOntologyLinks.length >= 2, "Expected >= 2 cross-ontology defineLinks");
      assert.equal(summary.docsManifestPresent, true);
      assert.match(oacTxt, /\(:imports \[/);
    }
  });

  it("enforces VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and Green-Cross fail-closed", () => {
    const runtime = createDomainOsdkRuntime();
    const firstAction = Object.keys(ACTION_BINDINGS)[0] as ActionApiName;
    const binding = ACTION_BINDINGS[firstAction];

    // Reject missing primary key fail-closed
    const badPk = runtime.executeAction(firstAction, "VALIDATE_ONLY", { egressPermitted: false });
    assert.equal(badPk.ok, false);

    // Reject egressPermitted=true fail-closed (ADR-2608130100)
    const badEgress = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-1",
      egressPermitted: true,
    });
    assert.equal(badEgress.ok, false);

    // Reject secret leak (ADR-0093)
    const badSecretKey = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-secret-key",
      egressPermitted: false,
      token: "synthetic-redacted-key",
    });
    assert.equal(badSecretKey.ok, false);

    const badSecretVal = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-secret-val",
      egressPermitted: false,
      note: ["ghp", "syntheticTest00000000000000000"].join("_"),
    });
    assert.equal(badSecretVal.ok, false);

    // Pass VALIDATE_ONLY then VALIDATE_AND_EXECUTE
    const payload: Record<string, unknown> = {
      [binding.primaryKey]: "id-valid-001",
      egressPermitted: false,
      executionMode: "VALIDATE_ONLY",
      governanceStatus: "admitted",
      createdAt: "2026-12-15T00:00:00.000Z",
    };
    const digest = computeValidationDigest(payload);
    payload.validationDigest = digest;

    const dry = runtime.executeAction(firstAction, "VALIDATE_ONLY", payload);
    assert.equal(dry.ok, true);
    assert.equal(runtime.listObjects(binding.objectType).length, 0);

    const exec = runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", {
      ...payload,
      executionMode: "VALIDATE_AND_EXECUTE",
    });
    assert.equal(exec.ok, true);
    assert.equal(runtime.listObjects(binding.objectType).length, 1);

    // Reject duplicate execution idempotency violation
    const dup = runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", payload);
    assert.equal(dup.ok, false);
  });

  it("binds OperatingRole and JournalEntry to awai.wellbecoming-network-effect.osdk.v1 with fail-closed guardrails (AWAI-4555)", () => {
    const runtime = createDomainOsdkRuntime();
    const roleBase: Record<string, unknown> = {
      entityId: "role-marketer-1",
      roleName: "marketer",
      slotIndex: 1,
      capabilityCeiling: 0.5,
      egressPermitted: false,
      executionMode: "VALIDATE_ONLY",
      governanceStatus: "admitted",
      createdAt: "2026-12-20T00:00:00.000Z",
    };
    const withDigest = (p: Record<string, unknown>) => ({ ...p, validationDigest: computeValidationDigest(p) });

    // Valid binding passes VALIDATE_ONLY and stamps the default policy ref on execute.
    const valid = withDigest({
      ...roleBase,
      networkEffectPolicyRef: WELLBECOMING_NETWORK_EFFECT_SCHEMA,
      monitorCost: 0.19,
      homophilyDiscount: 0.5,
      paidReferralBounty: false,
      lockInExitBarrier: false,
    });
    assert.equal(runtime.executeAction("assign-operating-role", "VALIDATE_ONLY", valid).ok, true);
    const executed = runtime.executeAction("assign-operating-role", "VALIDATE_AND_EXECUTE", {
      ...valid,
      executionMode: "VALIDATE_AND_EXECUTE",
    });
    assert.equal(executed.ok, true);
    assert.equal(executed.record?.networkEffectPolicyRef, WELLBECOMING_NETWORK_EFFECT_SCHEMA);
    assert.equal(
      (summaryWellbecoming().schema),
      WELLBECOMING_NETWORK_EFFECT_SCHEMA,
    );

    // Omitting the ref defaults to the canonical schema on execute.
    const omitted = runtime.executeAction("assign-operating-role", "VALIDATE_AND_EXECUTE", {
      ...withDigest({ ...roleBase, entityId: "role-supporter-1", roleName: "supporter" }),
      executionMode: "VALIDATE_AND_EXECUTE",
    });
    assert.equal(omitted.ok, true);
    assert.equal(omitted.record?.networkEffectPolicyRef, WELLBECOMING_NETWORK_EFFECT_SCHEMA);

    const rejected: Array<[string, Record<string, unknown>]> = [
      ["wrong policy ref", { networkEffectPolicyRef: "awai.wellbecoming-network-effect.osdk.v2" }],
      ["paid referral bounty", { paidReferralBounty: true }],
      ["lock-in exit barrier", { lockInExitBarrier: true }],
      ["monitorCost at ceiling", { monitorCost: NETWORK_EFFECT_MONITOR_COST_CEILING }],
      ["monitorCost above ceiling", { monitorCost: 0.5 }],
      ["homophilyDiscount below floor", { homophilyDiscount: 0.49 }],
      ["wellbecomingScore field", { wellbecomingScore: 42 }],
      ["leaderboard field", { leaderboard: true }],
      ["nested ranking field", { metrics: { populationRank: 3 } }],
    ];
    for (const [label, extra] of rejected) {
      const payload = withDigest({ ...roleBase, entityId: `bad-${label}`, ...extra });
      const result = runtime.executeAction("assign-operating-role", "VALIDATE_ONLY", payload);
      assert.equal(result.ok, false, label);
      assert.match(result.reason ?? "", /Wellbecoming network-effect violation/, label);
    }

    // record-loop-evidence carries the same guardrails.
    const evidenceBase: Record<string, unknown> = {
      entityId: "evidence-1",
      phase: "observe",
      evidenceDigest: "abc123",
      verified: true,
      egressPermitted: false,
      executionMode: "VALIDATE_ONLY",
      governanceStatus: "admitted",
      createdAt: "2026-12-20T00:00:00.000Z",
    };
    const goodEvidence = runtime.executeAction(
      "record-loop-evidence",
      "VALIDATE_AND_EXECUTE",
      {
        ...withDigest({ ...evidenceBase, monitorCost: 0.1, homophilyDiscount: 0.75 }),
        executionMode: "VALIDATE_AND_EXECUTE",
      },
    );
    assert.equal(goodEvidence.ok, true);
    assert.equal(goodEvidence.record?.networkEffectPolicyRef, WELLBECOMING_NETWORK_EFFECT_SCHEMA);

    const badEvidence = runtime.executeAction(
      "record-loop-evidence",
      "VALIDATE_ONLY",
      withDigest({ ...evidenceBase, entityId: "evidence-bad", monitorCost: 0.2 }),
    );
    assert.equal(badEvidence.ok, false);
    assert.match(badEvidence.reason ?? "", /monitorCost/);

    function summaryWellbecoming() {
      return getSchemaSummary().wellbecomingNetworkEffect;
    }
  });
});
