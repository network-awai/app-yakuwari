import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import {
  ACTION_BINDINGS,
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  LOCK_IN_ADR,
  NETWORK_EFFECT_FORBIDDEN_RANKING_KEYS,
  NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
  NETWORK_EFFECT_MONITOR_COST_CEILING,
  OBJECT_TYPE_PRIMARY_KEYS,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  NO_RANKING_ADR,
  REFERRAL_BOUNTY_ADR,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  WELLBECOMING_NETWORK_EFFECT_SCHEMA,
  type ActionApiName,
  type ExecutionMode,
} from "./constants.mts";
import { $Actions, $Interfaces, $Objects, $ontologyRid } from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
];

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "secret",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "authorization",
  "cookie",
]);

export { $Actions, $Interfaces, $Objects, $ontologyRid };

export interface ActionReceipt {
  readonly actionApiName: ActionApiName;
  readonly objectType: string;
  readonly primaryKeyValue: string;
  readonly executionMode: ExecutionMode;
  readonly validationDigest: string;
  readonly egressPermitted: boolean;
  readonly recordedAt: string;
}

export interface OsdkActionResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly receipt?: ActionReceipt;
  readonly record?: Record<string, unknown>;
}

export function computeValidationDigest(payload: Record<string, unknown>): string {
  const sorted: Record<string, unknown> = {};
  for (const k of Object.keys(payload).sort()) {
    if (k !== "validationDigest" && k !== "executionMode") sorted[k] = payload[k];
  }
  return createHash("sha256").update(JSON.stringify(sorted)).digest("hex");
}

export function assertGreenCrossSafe(params: Record<string, unknown>): void {
  if (params.egressPermitted === true) {
    throw new Error(`Green-Cross violation (${GREEN_CROSS_ADR}): egressPermitted=true rejected fail-closed`);
  }
  for (const [k, v] of Object.entries(params)) {
    if (FORBIDDEN_CREDENTIAL_KEYS.has(k.toLowerCase())) {
      throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): forbidden key "${k}"`);
    }
    if (typeof v === "string") {
      for (const re of SECRET_PATTERNS) {
        if (re.test(v)) {
          throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): secret pattern in "${k}"`);
        }
      }
    }
  }
}

/**
 * AWAI-4555 fail-closed guardrails for the wellbecoming network-effect
 * contract (awai.wellbecoming-network-effect.osdk.v1, parent AWAI-4546).
 *
 * Applied to assign-operating-role and record-loop-evidence only. Rejects:
 * - paid referral bounties (ADR-0022)
 * - lock-in exit barriers (ADR-2608090200)
 * - G8 population ranking / leaderboard / wellbecoming-score fields
 *   (ADR-2611071400), including in nested payloads
 * - homophilyDiscount < 0.50 and monitorCost >= 0.20
 * - a networkEffectPolicyRef that names any other schema
 *
 * Absent optional fields are legal (backward compatibility with existing
 * role assignments and journal entries). This check never grants spend,
 * outbound send, publish or deployment authority: Data != Authority.
 */
const NETWORK_EFFECT_GUARDED_ACTIONS: ReadonlySet<string> = new Set([
  "assign-operating-role",
  "record-loop-evidence",
]);

function assertNoRankingFields(value: unknown, path: string): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoRankingFields(item, `${path}[${index}]`));
    return;
  }
  if (value === null || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if ((NETWORK_EFFECT_FORBIDDEN_RANKING_KEYS as readonly string[]).includes(k)) {
      throw new Error(
        `Wellbecoming network-effect violation (${NO_RANKING_ADR}): forbidden G8 population ranking field "${path}.${k}" rejected fail-closed`,
      );
    }
    assertNoRankingFields(v, `${path}.${k}`);
  }
}

export function assertNetworkEffectGuardrails(
  actionApiName: ActionApiName,
  params: Record<string, unknown>,
): void {
  if (!NETWORK_EFFECT_GUARDED_ACTIONS.has(actionApiName)) return;

  const ref = params.networkEffectPolicyRef;
  if (ref !== undefined && ref !== null && ref !== WELLBECOMING_NETWORK_EFFECT_SCHEMA) {
    throw new Error(
      `Wellbecoming network-effect violation: networkEffectPolicyRef "${String(ref)}" does not match ${WELLBECOMING_NETWORK_EFFECT_SCHEMA} rejected fail-closed`,
    );
  }
  if (params.paidReferralBounty === true) {
    throw new Error(
      `Wellbecoming network-effect violation (${REFERRAL_BOUNTY_ADR}): paid referral bounty rejected fail-closed`,
    );
  }
  if (params.lockInExitBarrier === true) {
    throw new Error(
      `Wellbecoming network-effect violation (${LOCK_IN_ADR}): lock-in exit barrier rejected fail-closed`,
    );
  }
  const homophilyDiscount = params.homophilyDiscount;
  if (homophilyDiscount !== undefined && homophilyDiscount !== null) {
    if (typeof homophilyDiscount !== "number" || !Number.isFinite(homophilyDiscount)) {
      throw new Error(
        `Wellbecoming network-effect violation: homophilyDiscount must be a finite number rejected fail-closed`,
      );
    }
    if (homophilyDiscount < NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR) {
      throw new Error(
        `Wellbecoming network-effect violation: homophilyDiscount ${homophilyDiscount} < ${NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR} rejected fail-closed`,
      );
    }
  }
  const monitorCost = params.monitorCost;
  if (monitorCost !== undefined && monitorCost !== null) {
    if (typeof monitorCost !== "number" || !Number.isFinite(monitorCost)) {
      throw new Error(
        `Wellbecoming network-effect violation: monitorCost must be a finite number rejected fail-closed`,
      );
    }
    if (monitorCost >= NETWORK_EFFECT_MONITOR_COST_CEILING) {
      throw new Error(
        `Wellbecoming network-effect violation: monitorCost ${monitorCost} >= ${NETWORK_EFFECT_MONITOR_COST_CEILING} rejected fail-closed`,
      );
    }
  }
  assertNoRankingFields(params, "params");
}

export function createDomainOsdkRuntime() {
  const stores = new Map<string, Map<string, Record<string, unknown>>>();
  for (const objectType of Object.keys(OBJECT_TYPE_PRIMARY_KEYS)) {
    stores.set(objectType, new Map());
  }
  const receipts: ActionReceipt[] = [];

  const localClient: Client = createClient("http://127.0.0.1:0", $ontologyRid, async () => "local-inprocess");

  function executeAction(
    actionApiName: ActionApiName,
    mode: ExecutionMode,
    params: Record<string, unknown>,
  ): OsdkActionResult {
    const binding = ACTION_BINDINGS[actionApiName];
    if (!binding) {
      return { ok: false, reason: `Unknown action: ${String(actionApiName)}` };
    }
    try {
      assertGreenCrossSafe(params);
      assertNetworkEffectGuardrails(actionApiName, params);
    } catch (err) {
      return { ok: false, reason: err instanceof Error ? err.message : String(err) };
    }
    const pkVal = params[binding.primaryKey];
    if (typeof pkVal !== "string" || !pkVal.trim()) {
      return { ok: false, reason: `Missing required primary key "${binding.primaryKey}"` };
    }
    const expectedDigest = computeValidationDigest(params);
    if (typeof params.validationDigest === "string" && params.validationDigest.length > 0 && params.validationDigest !== expectedDigest) {
      return { ok: false, reason: "Validation digest mismatch between VALIDATE_ONLY and execute payload" };
    }

    const store = stores.get(binding.objectType);
    if (!store) {
      return { ok: false, reason: `Unregistered objectType store: ${binding.objectType}` };
    }
    if (store.has(pkVal)) {
      return { ok: false, reason: `Duplicate ${binding.objectType} primary key: ${pkVal}` };
    }

    const receipt: ActionReceipt = {
      actionApiName,
      objectType: binding.objectType,
      primaryKeyValue: pkVal,
      executionMode: mode,
      validationDigest: expectedDigest,
      egressPermitted: false,
      recordedAt: new Date().toISOString(),
    };

    if (mode === "VALIDATE_ONLY") {
      return { ok: true, receipt };
    }

    const record: Record<string, unknown> = {
      ...params,
      // AWAI-4555: roles/evidence that omitted the policy ref inherit the
      // canonical schema so consumers never guess a network-effect contract.
      networkEffectPolicyRef:
        params.networkEffectPolicyRef ?? WELLBECOMING_NETWORK_EFFECT_SCHEMA,
      __apiName: binding.objectType,
      __primaryKey: pkVal,
      egressPermitted: false,
      executionMode: mode,
      validationDigest: expectedDigest,
      governanceStatus: "recorded",
      updatedAt: receipt.recordedAt,
    };
    store.set(pkVal, record);
    receipts.push(receipt);
    return { ok: true, receipt, record };
  }

  function listObjects(objectType: string): Array<Record<string, unknown>> {
    return Array.from(stores.get(objectType)?.values() ?? []);
  }

  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    sdkOntologyRid: $ontologyRid,
    namespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
    client: localClient,
    executeAction,
    listObjects,
    getReceipts: () => [...receipts],
  };
}

export function getSchemaSummary() {
  const ontPath = join(osdkDir, "ontology.json");
  const raw = JSON.parse(readFileSync(ontPath, "utf8")) as {
    ontology?: {
      objectTypes?: Record<string, unknown>;
      actionTypes?: Record<string, unknown>;
      linkTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
    importedOntology?: {
      objectTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
  };
  const ont = raw.ontology ?? {};
  const imp = raw.importedOntology ?? {};
  const linkEntries = Object.values(ont.linkTypes ?? {}) as Array<{
    linkType?: {
      definition?: {
        oneToMany?: {
          objectTypeRidOneSide?: string;
          objectTypeRidManySide?: string;
        };
      };
    };
  }>;
  const crossLinks = linkEntries
    .filter((entry) => {
      const oneObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "";
      const manyObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidManySide ?? "";
      return /^(gov|oac)./.test(oneObj) || /^(gov|oac)./.test(manyObj);
    })
    .map((entry) => entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "");
  const kotobaOacPath = join(osdkDir, "ontology.oac.kotoba");
  const docsManifestPath = join(osdkDir, "docs-manifest.oac.kotoba");
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    objectTypes: Object.keys(ont.objectTypes ?? {}),
    actionTypes: Object.keys(ont.actionTypes ?? {}),
    linkTypes: Object.keys(ont.linkTypes ?? {}),
    interfaceTypes: Object.keys(ont.interfaceTypes ?? {}),
    importedInterfaceTypes: Object.keys(imp.interfaceTypes ?? {}),
    importedObjectTypes: Object.keys(imp.objectTypes ?? {}),
    crossOntologyLinks: crossLinks,
    kotobaOacPresent: existsSync(kotobaOacPath),
    docsManifestPresent: existsSync(docsManifestPath),
    adrs: { greenCross: GREEN_CROSS_ADR, credentialCards: CREDENTIAL_CARDS_ADR },
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
    wellbecomingNetworkEffect: {
      schema: WELLBECOMING_NETWORK_EFFECT_SCHEMA,
      monitorCostCeilingExclusive: NETWORK_EFFECT_MONITOR_COST_CEILING,
      homophilyDiscountFloor: NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
    },
  };
}
