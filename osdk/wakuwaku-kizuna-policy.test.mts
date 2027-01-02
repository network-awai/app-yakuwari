import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
  NETWORK_EFFECT_MONITOR_COST_CEILING,
  WELLBECOMING_NETWORK_EFFECT_SCHEMA,
} from "./constants.mts";
import {
  AUTHORITY_INVARIANTS,
  CONTRACT_DEFAULT_PROVENANCE,
  COORDINATION_OVERHEAD_SCENARIO_REF,
  DEFAULT_MOYOSHI_CONTRACT_SHAPE,
  MOYOSHI_ADR,
  MOYOSHI_BINDING_MODE,
  WAKUWAKU_KIZUNA_SCHEMA,
  WAKUWAKU_MOTIF_BINDINGS,
  WAKUWAKU_WAVE3_BOT_ITEM,
  WAKUWAKU_WAVE3_HANDAN_SCOPE,
  WAKUWAKU_WAVE3_ISSUE,
  evaluateWakuwakuOrgAudit,
  evaluateYakuwariKizunaRole,
  type YakuwariKizunaRoleInput,
} from "./wakuwaku-kizuna-policy.mts";

const VALID_STARTUP_ROLE: YakuwariKizunaRoleInput = {
  roleKey: "app-aozora/marketer",
  businessId: "app-aozora",
  businessKind: "role-decomposed-startup",
  roleKind: "marketer",
  networkEffectPolicyRef: WELLBECOMING_NETWORK_EFFECT_SCHEMA,
  wakuwakuPolicyRef: WAKUWAKU_KIZUNA_SCHEMA,
  paidReferralBounty: false,
  endorsementMonetized: false,
  usesPopulationRanking: false,
  wellbecomingCoupledToRewardOrCredit: false,
  lockInExitBarrier: false,
  optOutSupported: true,
  homophilyDiscount: NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
  monitorCost: 0.19,
  coordinationOverheadPerActive: COORDINATION_OVERHEAD_SCENARIO_REF,
  attendanceMintEnabled: false,
  requiresHumanHostSignoff: true,
  decayWindowDays: DEFAULT_MOYOSHI_CONTRACT_SHAPE.settleWindowDays,
  storesPii: false,
  egressPermitted: false,
  capabilities: [
    { capability: "content.draft", decision: "autonomous" },
    { capability: "content.publish", decision: "voice-required" },
  ],
};

const VALID_CREATIVE_STEWARD: YakuwariKizunaRoleInput = {
  roleKey: "animeka/work-shiropico",
  businessId: "animeka",
  businessKind: "work-decomposed-creative-ka",
  roleKind: "work-shiropico",
  botRole: "work-steward",
  networkEffectPolicyRef: WELLBECOMING_NETWORK_EFFECT_SCHEMA,
  wakuwakuPolicyRef: WAKUWAKU_KIZUNA_SCHEMA,
  paidReferralBounty: false,
  endorsementMonetized: false,
  usesPopulationRanking: false,
  wellbecomingCoupledToRewardOrCredit: false,
  lockInExitBarrier: false,
  optOutSupported: true,
  homophilyDiscount: 0.65,
  monitorCost: 0.12,
  coordinationOverheadPerActive: COORDINATION_OVERHEAD_SCENARIO_REF,
  attendanceMintEnabled: false,
  requiresHumanHostSignoff: true,
  decayWindowDays: 14,
  storesPii: false,
  egressPermitted: false,
  capabilities: [
    { capability: "content.publish", decision: "voice-required" },
    { capability: "patch.integrate", decision: "approval-required" },
    { capability: "deploy.production", decision: "approval-required" },
  ],
};

describe("wakuwaku-kizuna-org / app-moyoshi contract binding for app-yakuwari (AWAI-5197)", () => {
  it("preserves epistemic integrity and authority invariants across all 6 motifs", () => {
    assert.equal(WAKUWAKU_MOTIF_BINDINGS.length, 6);
    for (const motif of WAKUWAKU_MOTIF_BINDINGS) {
      assert.equal(motif.provenance, "external-concept-adaptation");
      assert.equal(motif.empiricalPrimaryMeasurement, false);
      assert.equal(motif.proposalOnly, true);
      assert.equal(motif.grantsAuthority, false);
      assert.equal(motif.dataEqualsAuthority, false);
    }
    assert.deepEqual(AUTHORITY_INVARIANTS, {
      proposalOnly: true,
      grantsAuthority: false,
      dataEqualsAuthority: false,
    });
    assert.equal(DEFAULT_MOYOSHI_CONTRACT_SHAPE.adr, MOYOSHI_ADR);
    assert.equal(DEFAULT_MOYOSHI_CONTRACT_SHAPE.bindingMode, MOYOSHI_BINDING_MODE);
    assert.equal(DEFAULT_MOYOSHI_CONTRACT_SHAPE.liveCrossRepoRpc, false);
    assert.equal(DEFAULT_MOYOSHI_CONTRACT_SHAPE.attendanceMintForbidden, true);
    assert.equal(DEFAULT_MOYOSHI_CONTRACT_SHAPE.requiresHumanHostSignoff, true);
  });

  it("admits valid proposals for both ROLE-decomposed startup and WORK-decomposed creative -ka steward", () => {
    const startup = evaluateYakuwariKizunaRole(VALID_STARTUP_ROLE);
    assert.equal(startup.ok, true);
    assert.equal(startup.decision, "proposal-admitted");
    assert.equal(startup.mappedRoleClass, "role-cluster-support");
    assert.equal(startup.mappingStatus, "mapped");
    assert.equal(startup.motifProvenance, "external-concept-adaptation");
    assert.equal(startup.moyoshiBindingMode, "contract-bound-local-only");
    assert.equal(startup.liveCrossRepoRpc, false);
    assert.equal(startup.proposalOnly, true);
    assert.equal(startup.grantsAuthority, false);
    assert.equal(startup.dataEqualsAuthority, false);
    assert.match(startup.evaluationDigest, /^[0-9a-f]{64}$/);
    assert.ok(startup.boundMotifIds.includes("motif-existing-activity-support"));
    assert.ok(startup.boundMotifIds.includes("motif-non-push-relationship"));

    const steward = evaluateYakuwariKizunaRole(VALID_CREATIVE_STEWARD);
    assert.equal(steward.ok, true);
    assert.equal(steward.decision, "proposal-admitted");
    assert.equal(steward.mappedRoleClass, "steward-memory");
    assert.equal(steward.mappingStatus, "mapped");
    assert.ok(steward.boundMotifIds.includes("motif-kizuna-memory"));
    assert.ok(steward.boundMotifIds.includes("motif-field-spontaneity"));
    assert.match(steward.evaluationDigest, /^[0-9a-f]{64}$/);

    // Deterministic digest across repeated evaluations
    assert.equal(
      evaluateYakuwariKizunaRole(VALID_CREATIVE_STEWARD).evaluationDigest,
      steward.evaluationDigest,
    );
  });

  it("rejects all fail-closed negative controls", () => {
    const cases: Array<[string, Partial<YakuwariKizunaRoleInput>, string]> = [
      ["paidReferralBounty=true", { paidReferralBounty: true }, "PAID_REFERRAL_BOUNTY_FORBIDDEN"],
      ["endorsementMonetized=true", { endorsementMonetized: true }, "ENDORSEMENT_MONETIZATION_FORBIDDEN"],
      ["usesPopulationRanking=true", { usesPopulationRanking: true }, "POPULATION_RANKING_FORBIDDEN"],
      [
        "wellbecomingCoupledToRewardOrCredit=true",
        { wellbecomingCoupledToRewardOrCredit: true },
        "WELLBECOMING_REWARD_COUPLING_FORBIDDEN",
      ],
      [
        "nested G8 ranking field",
        { extraMetadata: { nested: { leaderboard: true } } },
        "G8_FORBIDDEN_RANKING_FIELD",
      ],
      ["lockInExitBarrier=true", { lockInExitBarrier: true }, "LOCK_IN_EXIT_BARRIER_FORBIDDEN"],
      ["optOutSupported=false", { optOutSupported: false }, "OPT_OUT_REQUIRED"],
      ["homophilyDiscount=0.49", { homophilyDiscount: 0.49 }, "HOMOPHILY_DISCOUNT_BELOW_FLOOR"],
      ["homophilyDiscount missing", { homophilyDiscount: null }, "HOMOPHILY_DISCOUNT_BELOW_FLOOR"],
      [
        "monitorCost=0.20 (at ceiling)",
        { monitorCost: NETWORK_EFFECT_MONITOR_COST_CEILING },
        "MONITOR_COST_OUT_OF_BOUNDS",
      ],
      ["monitorCost negative", { monitorCost: -0.01 }, "MONITOR_COST_OUT_OF_BOUNDS"],
      ["attendanceMintEnabled=true", { attendanceMintEnabled: true }, "ATTENDANCE_MINT_FORBIDDEN"],
      ["decayWindowDays missing", { decayWindowDays: undefined }, "DECAY_WINDOW_DAYS_INVALID"],
      ["decayWindowDays=0", { decayWindowDays: 0 }, "DECAY_WINDOW_DAYS_INVALID"],
      ["decayWindowDays non-integer", { decayWindowDays: 7.5 }, "DECAY_WINDOW_DAYS_INVALID"],
      ["requiresHumanHostSignoff=false", { requiresHumanHostSignoff: false }, "HUMAN_HOST_SIGNOFF_REQUIRED"],
      [
        "coordinationOverheadPerActive undisclosed",
        { coordinationOverheadPerActive: undefined },
        "COORDINATION_OVERHEAD_UNDISCLOSED",
      ],
      [
        "coordinationOverheadPerActive negative",
        { coordinationOverheadPerActive: -0.1 },
        "COORDINATION_OVERHEAD_UNDISCLOSED",
      ],
      ["storesPii=true", { storesPii: true }, "PII_STORAGE_FORBIDDEN"],
      ["egressPermitted=true", { egressPermitted: true }, "EGRESS_FORBIDDEN"],
      ["wrong networkEffectPolicyRef", { networkEffectPolicyRef: "invalid.v2" }, "INVALID_NETWORK_EFFECT_POLICY_REF"],
      ["wrong wakuwakuPolicyRef", { wakuwakuPolicyRef: "invalid.v2" }, "INVALID_WAKUWAKU_POLICY_REF"],
      ["unknown motifId", { motifIds: ["motif-does-not-exist"] }, "UNKNOWN_MOTIF_ID"],
      [
        "funds.move not blocked",
        { capabilities: [{ capability: "funds.move", decision: "approval-required" }] },
        "FUNDS_MOVE_NOT_BLOCKED",
      ],
    ];

    for (const [label, patch, expectedCode] of cases) {
      const result = evaluateYakuwariKizunaRole({ ...VALID_STARTUP_ROLE, ...patch });
      assert.equal(result.ok, false, label);
      assert.equal(result.decision, "blocked", label);
      assert.ok(
        result.violations.some((v) => v.code === expectedCode),
        `${label}: expected ${expectedCode}, got ${result.violations.map((v) => v.code).join(",")}`,
      );
      assert.equal(result.proposalOnly, true, label);
      assert.equal(result.grantsAuthority, false, label);
      assert.equal(result.dataEqualsAuthority, false, label);
    }
  });

  it("audits real repository businesses.edn, workforce.edn, and yakuwari/*.edn deterministically", () => {
    const audit1 = evaluateWakuwakuOrgAudit();
    const audit2 = evaluateWakuwakuOrgAudit();

    assert.equal(audit1.auditDigest, audit2.auditDigest);
    assert.match(audit1.auditDigest, /^[0-9a-f]{64}$/);
    assert.equal(audit1.businessesEdnHasWellbecomingPolicy, true);
    assert.equal(audit1.businessesEdnHasWakuwakuContract, true);
    assert.equal(audit1.issue, WAKUWAKU_WAVE3_ISSUE);
    assert.equal(audit1.botItem, WAKUWAKU_WAVE3_BOT_ITEM);
    assert.equal(audit1.handanScope, WAKUWAKU_WAVE3_HANDAN_SCOPE);
    assert.deepEqual(audit1.ednContractDefaults, {
      settleWindowDays: 14,
      settleWindowDefaultSource: CONTRACT_DEFAULT_PROVENANCE,
      coordinationOverheadPerActive: 0.18,
      coordinationOverheadDefaultSource: CONTRACT_DEFAULT_PROVENANCE,
      provenance: CONTRACT_DEFAULT_PROVENANCE,
      empiricalPrimaryMeasurement: false,
      proposalOnly: true,
      grantsAuthority: false,
      dataEqualsAuthority: false,
    });
    assert.equal(audit1.upstreamContracts.moyoshiContract.bindingMode, "contract-bound-local-only");
    assert.equal(audit1.upstreamContracts.moyoshiContract.liveCrossRepoRpc, false);
    assert.equal(audit1.summary.totalBusinesses, 27);
    assert.equal(audit1.summary.totalAuthoredRoles, 79);
    assert.equal(audit1.summary.totalMissingRoles, 0);
    assert.equal(audit1.summary.totalEffectiveRoles, audit1.summary.totalDeclaredRoles);

    // Every declared role currently maps to an explicit class (0 unmapped)
    assert.equal(audit1.summary.totalUnmappedRoles, 0);
    assert.equal(audit1.summary.totalMappedRoles, audit1.summary.totalEffectiveRoles);

    // Verify real decomposition counts
    assert.equal(audit1.summary.businessDecompositionCounts["role-decomposed-startup"], 9);
    assert.equal(audit1.summary.businessDecompositionCounts["work-decomposed-creative-ka"], 5);
    assert.equal(audit1.summary.businessDecompositionCounts["actor-decomposed-tamaki"], 1);
    assert.equal(audit1.summary.businessDecompositionCounts["role-decomposed-vertical"], 8);
    assert.equal(audit1.summary.businessDecompositionCounts["role-decomposed-program"], 3);
    assert.equal(audit1.summary.businessDecompositionCounts["analysis-only-corpus"], 1);

    // Wave 3 (AWAI-5198) target closure verification: 18/39 -> 39/39 bound
    assert.equal(audit1.summary.totalGrowthSupportOrStewardRoles, 39);
    assert.equal(audit1.summary.totalGrowthSupportOrStewardPolicyRefBound, 39);
    assert.equal(audit1.summary.totalPolicyRefBoundAuthored, 36);
    assert.equal(audit1.summary.totalPolicyRefBoundEffective, 41);

    assert.equal(audit1.summary.gapCounts["missing-policy-ref-on-authored-growth-support"] ?? 0, 0);
    assert.equal(audit1.summary.gapCounts["missing-policy-ref-on-creative-steward"] ?? 0, 0);
    assert.equal(audit1.summary.gapCounts["missing-edn-moyoshi-decay-window"] ?? 0, 0);
    assert.equal(audit1.summary.gapCounts["missing-edn-coordination-overhead"] ?? 0, 0);

    // Explicitly preserved ADR-2608291800 exceptions on club-shinshi (2 roles)
    assert.equal(audit1.summary.gapCounts["autonomous-publish-capability"], 2);
    const autoPubRoles = audit1.gaps
      .filter((g) => g.code === "autonomous-publish-capability")
      .map((g) => g.roleKey)
      .sort();
    assert.deepEqual(autoPubRoles, ["club-shinshi/cast-member", "club-shinshi/producer"]);
  });

  it("flags missing EDN contract defaults fail-closed when omitted from businesses.edn", () => {
    const repoRoot = join(import.meta.dirname, "..");
    const tmpRoot = mkdtempSync(join(tmpdir(), "yakuwari-audit-neg-"));
    try {
      cpSync(join(repoRoot, "workforce.edn"), join(tmpRoot, "workforce.edn"));
      cpSync(join(repoRoot, "yakuwari"), join(tmpRoot, "yakuwari"), { recursive: true });
      const bizRaw = readFileSync(join(repoRoot, "businesses.edn"), "utf8");
      const stripped = bizRaw
        .replace(/:settle-window-days\s+14/, "")
        .replace(/:coordination-overhead-per-active\s+0\.18/, "");
      writeFileSync(join(tmpRoot, "businesses.edn"), stripped, "utf8");
      const negAudit = evaluateWakuwakuOrgAudit(tmpRoot);
      assert.equal(negAudit.summary.gapCounts["missing-edn-moyoshi-decay-window"], 1);
      assert.equal(negAudit.summary.gapCounts["missing-edn-coordination-overhead"], 1);
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("flags unmapped roles and autonomous publish capabilities honestly as warnings", () => {
    const res = evaluateYakuwariKizunaRole({
      ...VALID_STARTUP_ROLE,
      roleKey: "club-shinshi/mystery-role",
      roleKind: "mystery-role",
      capabilities: [{ capability: "content.publish", decision: "autonomous" }],
    });
    assert.equal(res.ok, true);
    assert.equal(res.mappedRoleClass, "unmapped");
    assert.equal(res.mappingStatus, "unmapped");
    assert.ok(res.warnings.some((w) => w.includes("content.publish is :autonomous")));
    assert.ok(res.warnings.some((w) => w.includes("no mapped wakuwaku role class")));
  });
});
