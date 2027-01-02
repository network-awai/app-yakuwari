/**
 * Additive OSDK / TypeScript policy & repository audit module for AWAI-5197
 * (Wave 2c, parent AWAI-5196, Bot Item 1849, Handan Scope codex:AWAI-5197):
 *
 * Binds:
 *   1. `wakuwaku-kizuna-org` design invariants (network-awai/network-awai-apex#739,
 *      AWAI-5196) — motifs adapted from 小阪裕司「わくわく系マーケティング」 strictly
 *      tagged `external-concept-adaptation` (conceptual references, NOT empirical
 *      primary measurements).
 *   2. `network-awai/app-moyoshi` (canonical repo `network-awai/actor-moyoshi`,
 *      ADR-2606272100) validated-tie decay-window contract shape
 *      (`settleWindowDays`, `attendanceMintForbidden: true`,
 *      `requiresHumanHostSignoff: true`) — referenced as
 *      `contract-bound-local-only` (NO live cross-repo RPC).
 *   3. `network-awai/app-yakuwari`'s real business & role taxonomy (ROLE-decomposed
 *      startups / verticals / programs vs WORK/steward-decomposed creative `-ka`
 *      vs ACTOR-decomposed `etzhayyim` vs analysis-only `hyakka`).
 *
 * Preserves AWAI-4555 (#25) `awai.wellbecoming-network-effect.osdk.v1` guardrails
 * and each role's `:yakuwari/capabilities` boundaries (`:voice-required` /
 * `:approval-required` / `:blocked`).
 *
 * Authority & Epistemic invariants:
 *   - proposalOnly: true, grantsAuthority: false, dataEqualsAuthority: false.
 *   - Zero secrets, zero PII (ADR-0093, G2). Pure TypeScript (.mts), zero .sh/.mjs.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  LOCK_IN_ADR,
  NETWORK_EFFECT_FORBIDDEN_RANKING_KEYS,
  NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR,
  NETWORK_EFFECT_MONITOR_COST_CEILING,
  NO_RANKING_ADR,
  REFERRAL_BOUNTY_ADR,
  REPO_FULL_NAME,
  WELLBECOMING_NETWORK_EFFECT_ISSUE,
  WELLBECOMING_NETWORK_EFFECT_LEDGER,
  WELLBECOMING_NETWORK_EFFECT_SCHEMA,
} from "./constants.mts";

export const WAKUWAKU_KIZUNA_SCHEMA = "awai.wakuwaku-yakuwari-kizuna.osdk.v1" as const;
export const WAKUWAKU_ORG_UPSTREAM_SCHEMA = "awai.wakuwaku-org-design.osdk.v1" as const;
export const WAKUWAKU_ORG_UPSTREAM_PR = "network-awai/network-awai-apex#739" as const;
export const WAKUWAKU_YAKUWARI_ISSUE = "AWAI-5197" as const;
export const WAKUWAKU_WAVE3_ISSUE = "AWAI-5198" as const;
export const WAKUWAKU_PARENT_ISSUE = "AWAI-5196" as const;
export const WAKUWAKU_BOT_ITEM = 1849 as const;
export const WAKUWAKU_WAVE3_BOT_ITEM = 1850 as const;
export const WAKUWAKU_HANDAN_SCOPE = "codex:AWAI-5197" as const;
export const WAKUWAKU_WAVE3_HANDAN_SCOPE = "codex:AWAI-5198" as const;
export const CONTRACT_DEFAULT_PROVENANCE =
  "contract-default-from-AWAI-5196-and-ADR-2606272100" as const;

export const MOYOSHI_ADR = "ADR-2606272100" as const;
export const MOYOSHI_REPO = "network-awai/app-moyoshi" as const;
export const MOYOSHI_CANONICAL_REPO = "network-awai/actor-moyoshi" as const;
export const MOYOSHI_BINDING_MODE = "contract-bound-local-only" as const;
/**
 * Contract-shape default for `settle-at = epoch + S` (1-day ledger clock in
 * ADR-2606272100). The ADR specifies the decay-window mechanism without pinning
 * a universal numeric S, so this value is explicitly a policy-shape default.
 */
export const MOYOSHI_CONTRACT_DEFAULT_SETTLE_WINDOW_DAYS = 14 as const;

export const MONITOR_COST_ADR = "ADR-2608082300" as const;
export const SURPLUS_REINVEST_ADR = "ADR-0034" as const;
export const HOMOPHILY_SOURCE = "Aral 2009" as const;
export const COORDINATION_OVERHEAD_SOURCE = "AWAI-5196" as const;
export const COORDINATION_OVERHEAD_SCENARIO_REF = 0.18 as const;

export const AUTHORITY_INVARIANTS = {
  proposalOnly: true,
  grantsAuthority: false,
  dataEqualsAuthority: false,
} as const;

export type MotifProvenance = "external-concept-adaptation";

export interface WakuwakuMotifBinding {
  readonly motifId: string;
  readonly labelJa: string;
  readonly labelEn: string;
  readonly sourceConceptRef: string;
  readonly provenance: MotifProvenance;
  readonly empiricalPrimaryMeasurement: false;
  readonly adrConstraintIds: readonly string[];
  readonly boundRoleClasses: readonly WakuwakuRoleClass[];
  readonly forbiddenCounterpart: string;
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
}

export type WakuwakuRoleClass =
  | "steward-memory"
  | "role-cluster-support"
  | "trust-safety"
  | "governance-stewardship"
  | "infrastructure-craft"
  | "outreach-commerce"
  | "unmapped";

export type BusinessDecompositionKind =
  | "role-decomposed-startup"
  | "work-decomposed-creative-ka"
  | "actor-decomposed-tamaki"
  | "role-decomposed-vertical"
  | "role-decomposed-program"
  | "analysis-only-corpus"
  | "unknown";

export const WAKUWAKU_MOTIF_BINDINGS: readonly WakuwakuMotifBinding[] = [
  {
    motifId: "motif-kando-kyokan",
    labelJa: "感動/共感創造",
    labelEn: "Emotional resonance and shared meaning creation",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (感動・共感起点の価値創出)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [REFERRAL_BOUNTY_ADR, NO_RANKING_ADR],
    boundRoleClasses: ["steward-memory", "role-cluster-support", "outreach-commerce"],
    forbiddenCounterpart: "Paid endorsement scripts or manufactured viral outrage",
    ...AUTHORITY_INVARIANTS,
  },
  {
    motifId: "motif-kizuna-memory",
    labelJa: "絆と顧客記憶",
    labelEn: "Bond continuity and relationship memory",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (絆・顧客記憶の継続)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [CREDENTIAL_CARDS_ADR, NO_RANKING_ADR, MOYOSHI_ADR],
    boundRoleClasses: ["steward-memory", "role-cluster-support"],
    forbiddenCounterpart: "Off-device PII dossiers, surveillance CRM, or attendance-minted ties",
    ...AUTHORITY_INVARIANTS,
  },
  {
    motifId: "motif-value-visibility",
    labelJa: "価値の可視化",
    labelEn: "Outcome value visibility without ranking",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (価値の伝達と可視化)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [MONITOR_COST_ADR, NO_RANKING_ADR],
    boundRoleClasses: ["role-cluster-support", "trust-safety", "governance-stewardship"],
    forbiddenCounterpart: "Public leaderboards, cohort percentiles, or individual trust/credit ranking (G8)",
    ...AUTHORITY_INVARIANTS,
  },
  {
    motifId: "motif-existing-activity-support",
    labelJa: "既存活動支援",
    labelEn: "Zero-disruption support for existing activities",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (既存の商い・活動に寄り添う支援)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [SURPLUS_REINVEST_ADR, LOCK_IN_ADR],
    boundRoleClasses: ["steward-memory", "role-cluster-support"],
    forbiddenCounterpart: "Forced migration, platform lock-in, or exit penalties",
    ...AUTHORITY_INVARIANTS,
  },
  {
    motifId: "motif-non-push-relationship",
    labelJa: "押し売りしない関係",
    labelEn: "Non-push, invitational, freely withdrawable relationship",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (押し売り・強引な販促をしない関係性)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [REFERRAL_BOUNTY_ADR, LOCK_IN_ADR, NO_RANKING_ADR],
    boundRoleClasses: ["role-cluster-support", "trust-safety", "outreach-commerce"],
    forbiddenCounterpart: "Referral bounties, dark-pattern retention, lock-in exit penalties, or minor targeting",
    ...AUTHORITY_INVARIANTS,
  },
  {
    motifId: "motif-field-spontaneity",
    labelJa: "現場/仲間の自発性",
    labelEn: "Frontline and peer spontaneity with role-steward separation",
    sourceConceptRef: "小阪裕司「わくわく系マーケティング」概念参照 (現場の工夫と仲間の自発的実践)",
    provenance: "external-concept-adaptation",
    empiricalPrimaryMeasurement: false,
    adrConstraintIds: [NO_RANKING_ADR, REFERRAL_BOUNTY_ADR],
    boundRoleClasses: ["steward-memory", "governance-stewardship", "infrastructure-craft"],
    forbiddenCounterpart: "Top-down quota enforcement, peer discipline scoring, or unpaid extraction",
    ...AUTHORITY_INVARIANTS,
  },
] as const;

export const WAKUWAKU_MOTIF_IDS = new Set(WAKUWAKU_MOTIF_BINDINGS.map((m) => m.motifId));

export interface MoyoshiContractShape {
  readonly schema: "com.etzhayyim.moyoshi.convening-contract.v1";
  readonly adr: typeof MOYOSHI_ADR;
  readonly sourceRepo: typeof MOYOSHI_REPO;
  readonly canonicalRepo: typeof MOYOSHI_CANONICAL_REPO;
  readonly bindingMode: typeof MOYOSHI_BINDING_MODE;
  readonly liveCrossRepoRpc: false;
  readonly settleWindowDays: number;
  readonly attendanceMintForbidden: true;
  readonly requiresHumanHostSignoff: true;
  readonly gates: readonly string[];
  readonly epistemicNote: string;
}

export function createMoyoshiContractShape(
  settleWindowDays: number = MOYOSHI_CONTRACT_DEFAULT_SETTLE_WINDOW_DAYS,
): MoyoshiContractShape {
  return {
    schema: "com.etzhayyim.moyoshi.convening-contract.v1",
    adr: MOYOSHI_ADR,
    sourceRepo: MOYOSHI_REPO,
    canonicalRepo: MOYOSHI_CANONICAL_REPO,
    bindingMode: MOYOSHI_BINDING_MODE,
    liveCrossRepoRpc: false,
    settleWindowDays,
    attendanceMintForbidden: true,
    requiresHumanHostSignoff: true,
    gates: [
      "G1-propose-not-act",
      "G2-bonds-not-turnout",
      "G3-opening-not-enclosure",
      "G4-mint-on-validated-ties-only",
      "G5-consent-bound",
      "G6-no-server-key",
    ],
    epistemicNote:
      "Referenced by contract shape only (contract-bound-local-only; zero live cross-repo RPC). ADR-2606272100 defines 1-day epoch settle-at = epoch + S without fixing a universal numeric S; 14 days is a local policy-shape default.",
  };
}

export const DEFAULT_MOYOSHI_CONTRACT_SHAPE = createMoyoshiContractShape();

export interface CapabilityEntry {
  readonly capability: string;
  readonly decision: string;
}

export interface YakuwariKizunaRoleInput {
  readonly roleKey: string;
  readonly businessId: string;
  readonly businessKind: BusinessDecompositionKind;
  readonly roleKind: string;
  readonly botRole?: string | null;
  readonly networkEffectPolicyRef?: string | null;
  readonly wakuwakuPolicyRef?: string | null;
  readonly motifIds?: readonly string[];
  // Wellbecoming network-effect guardrails (AWAI-4546 / AWAI-4555)
  readonly paidReferralBounty?: boolean;
  readonly endorsementMonetized?: boolean;
  readonly usesPopulationRanking?: boolean;
  readonly wellbecomingCoupledToRewardOrCredit?: boolean;
  readonly lockInExitBarrier?: boolean;
  readonly optOutSupported?: boolean;
  readonly homophilyDiscount?: number | null;
  readonly monitorCost?: number | null;
  // Explicit coordination overhead disclosure (AWAI-5196)
  readonly coordinationOverheadPerActive?: number | null;
  // app-moyoshi ADR-2606272100 contract shape (contract-bound-local-only)
  readonly attendanceMintEnabled?: boolean;
  readonly requiresHumanHostSignoff?: boolean;
  readonly decayWindowDays?: number | null;
  // Privacy & Green-Cross (ADR-0093 / G2 / ADR-2608130100)
  readonly storesPii?: boolean;
  readonly egressPermitted?: boolean;
  // Capability boundaries preserved from yakuwari/*.edn
  readonly capabilities?: readonly CapabilityEntry[];
  // Optional nested metadata scanned for G8 ranking keys
  readonly extraMetadata?: Record<string, unknown>;
}

export interface PolicyViolation {
  readonly code: string;
  readonly field: string;
  readonly adrOrSource: string;
  readonly message: string;
}

export interface YakuwariKizunaEvaluation {
  readonly ok: boolean;
  readonly decision: "proposal-admitted" | "blocked";
  readonly schema: typeof WAKUWAKU_KIZUNA_SCHEMA;
  readonly roleKey: string;
  readonly businessId: string;
  readonly businessKind: BusinessDecompositionKind;
  readonly roleKind: string;
  readonly mappedRoleClass: WakuwakuRoleClass;
  readonly mappingStatus: "mapped" | "unmapped";
  readonly boundMotifIds: readonly string[];
  readonly motifProvenance: MotifProvenance;
  readonly moyoshiBindingMode: typeof MOYOSHI_BINDING_MODE;
  readonly liveCrossRepoRpc: false;
  readonly violations: readonly PolicyViolation[];
  readonly warnings: readonly string[];
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
  readonly evaluationDigest: string;
}

const BUSINESS_DECOMPOSITION_BY_ID: Readonly<Record<string, BusinessDecompositionKind>> = {
  "network-isekai": "role-decomposed-startup",
  "club-shinshi": "role-decomposed-startup",
  "net-babiniku": "role-decomposed-startup",
  "oppai-fans": "role-decomposed-startup",
  "net-kotobase": "role-decomposed-startup",
  "app-aozora": "role-decomposed-startup",
  "nexus-x402": "role-decomposed-startup",
  "cloud-itonami": "role-decomposed-startup",
  "cloud-murakumo": "role-decomposed-startup",
  mangaka: "work-decomposed-creative-ka",
  animeka: "work-decomposed-creative-ka",
  gameka: "work-decomposed-creative-ka",
  dougaka: "work-decomposed-creative-ka",
  yukkuri: "work-decomposed-creative-ka",
  etzhayyim: "actor-decomposed-tamaki",
  sumai: "role-decomposed-vertical",
  "chuko-sha": "role-decomposed-vertical",
  inshoku: "role-decomposed-vertical",
  shigoto: "role-decomposed-vertical",
  biyo: "role-decomposed-vertical",
  tabi: "role-decomposed-vertical",
  manabi: "role-decomposed-vertical",
  kekkon: "role-decomposed-vertical",
  "kbb-migration": "role-decomposed-program",
  kotobascript: "role-decomposed-program",
  "cloud-itonami-numbering": "role-decomposed-program",
  hyakka: "analysis-only-corpus",
};

const ROLE_CLASS_BY_KIND: Readonly<Record<string, WakuwakuRoleClass>> = {
  // Growth & participatory support
  marketer: "role-cluster-support",
  supporter: "role-cluster-support",
  // Trust, safety, compliance & independent evaluation
  "trust-safety": "trust-safety",
  "regulatory-guard": "trust-safety",
  "ad-audience": "trust-safety",
  "kaizen-analyst": "trust-safety",
  "result-evaluator": "trust-safety",
  "loop-gardener": "trust-safety",
  // Governance & stewardship
  director: "governance-stewardship",
  "product-manager": "governance-stewardship",
  "financial-chief": "governance-stewardship",
  "revenue-growth-supervisor": "governance-stewardship",
  // Infrastructure, craft & corpus curation
  engineer: "infrastructure-craft",
  qa: "infrastructure-craft",
  designer: "infrastructure-craft",
  "episode-planner": "infrastructure-craft",
  "corpus-analyst": "infrastructure-craft",
  "disk-maintainer": "infrastructure-craft",
  "git-maintainer": "infrastructure-craft",
  "domain-steward": "infrastructure-craft",
  "radicle-github-bridge": "infrastructure-craft",
  "toshokan-maturity-curator": "infrastructure-craft",
  "yabai-phishing-watch-curator": "infrastructure-craft",
  // Outreach & commerce (non-push / anti-dark-pattern boundary)
  sales: "outreach-commerce",
  "ad-placement": "outreach-commerce",
  "ad-serving": "outreach-commerce",
  "cast-member": "outreach-commerce",
  producer: "outreach-commerce",
};

export function classifyBusinessDecomposition(businessId: string): BusinessDecompositionKind {
  return BUSINESS_DECOMPOSITION_BY_ID[businessId] ?? "unknown";
}

export function classifyYakuwariRole(
  roleKind: string,
  botRole?: string | null,
): WakuwakuRoleClass {
  if (
    botRole === "work-steward" ||
    roleKind.startsWith("work-") ||
    roleKind.startsWith("channel-")
  ) {
    return "steward-memory";
  }
  const direct = ROLE_CLASS_BY_KIND[roleKind];
  if (direct) return direct;
  if (botRole === "trust-safety" || botRole === "compliance" || botRole === "evaluator") {
    return "trust-safety";
  }
  if (botRole === "supervisor") return "governance-stewardship";
  if (botRole === "operations" || botRole === "curator" || botRole === "bridge") {
    return "infrastructure-craft";
  }
  return "unmapped";
}

export function defaultMotifsForRoleClass(roleClass: WakuwakuRoleClass): readonly string[] {
  return WAKUWAKU_MOTIF_BINDINGS.filter((m) =>
    (m.boundRoleClasses as readonly string[]).includes(roleClass),
  ).map((m) => m.motifId);
}

function sha256Canonical(value: unknown): string {
  const canonicalize = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(canonicalize);
    if (v !== null && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(v as Record<string, unknown>).sort()) {
        const entry = (v as Record<string, unknown>)[k];
        if (entry !== undefined) out[k] = canonicalize(entry);
      }
      return out;
    }
    return v;
  };
  return createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex");
}

function findForbiddenRankingKeys(value: unknown, path: string, out: PolicyViolation[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findForbiddenRankingKeys(item, `${path}[${idx}]`, out));
    return;
  }
  if (value === null || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if ((NETWORK_EFFECT_FORBIDDEN_RANKING_KEYS as readonly string[]).includes(k)) {
      out.push({
        code: "G8_FORBIDDEN_RANKING_FIELD",
        field: `${path}.${k}`,
        adrOrSource: `${NO_RANKING_ADR} (G8)`,
        message: `Forbidden G8 population ranking field "${path}.${k}" rejected fail-closed`,
      });
    }
    findForbiddenRankingKeys(v, `${path}.${k}`, out);
  }
}

/**
 * Pure deterministic fail-closed evaluator binding `wakuwaku-kizuna-org`
 * design invariants (AWAI-5196) + `app-moyoshi` ADR-2606272100 contract shape
 * (`contract-bound-local-only`) onto an `app-yakuwari` business role.
 */
export function evaluateYakuwariKizunaRole(
  input: YakuwariKizunaRoleInput,
): YakuwariKizunaEvaluation {
  const violations: PolicyViolation[] = [];
  const warnings: string[] = [];

  const mappedRoleClass = classifyYakuwariRole(input.roleKind, input.botRole);
  const mappingStatus = mappedRoleClass === "unmapped" ? ("unmapped" as const) : ("mapped" as const);
  const boundMotifIds =
    input.motifIds !== undefined ? [...input.motifIds] : [...defaultMotifsForRoleClass(mappedRoleClass)];

  if (!input.roleKey.trim()) {
    violations.push({
      code: "MISSING_ROLE_KEY",
      field: "roleKey",
      adrOrSource: WAKUWAKU_KIZUNA_SCHEMA,
      message: "roleKey must be a non-empty string",
    });
  }

  if (
    input.networkEffectPolicyRef !== undefined &&
    input.networkEffectPolicyRef !== null &&
    input.networkEffectPolicyRef !== WELLBECOMING_NETWORK_EFFECT_SCHEMA
  ) {
    violations.push({
      code: "INVALID_NETWORK_EFFECT_POLICY_REF",
      field: "networkEffectPolicyRef",
      adrOrSource: WELLBECOMING_NETWORK_EFFECT_ISSUE,
      message: `networkEffectPolicyRef "${input.networkEffectPolicyRef}" must match ${WELLBECOMING_NETWORK_EFFECT_SCHEMA}`,
    });
  }

  if (
    input.wakuwakuPolicyRef !== undefined &&
    input.wakuwakuPolicyRef !== null &&
    input.wakuwakuPolicyRef !== WAKUWAKU_KIZUNA_SCHEMA
  ) {
    violations.push({
      code: "INVALID_WAKUWAKU_POLICY_REF",
      field: "wakuwakuPolicyRef",
      adrOrSource: WAKUWAKU_YAKUWARI_ISSUE,
      message: `wakuwakuPolicyRef "${input.wakuwakuPolicyRef}" must match ${WAKUWAKU_KIZUNA_SCHEMA}`,
    });
  }

  for (const motifId of boundMotifIds) {
    if (!WAKUWAKU_MOTIF_IDS.has(motifId)) {
      violations.push({
        code: "UNKNOWN_MOTIF_ID",
        field: "motifIds",
        adrOrSource: WAKUWAKU_ORG_UPSTREAM_PR,
        message: `Unknown wakuwaku motifId "${motifId}"`,
      });
    }
  }

  // ADR-0022: paid referral bounties and endorsement monetization forbidden
  if (input.paidReferralBounty === true) {
    violations.push({
      code: "PAID_REFERRAL_BOUNTY_FORBIDDEN",
      field: "paidReferralBounty",
      adrOrSource: REFERRAL_BOUNTY_ADR,
      message: "Paid referral bounty rejected fail-closed (ADR-0022)",
    });
  }
  if (input.endorsementMonetized === true) {
    violations.push({
      code: "ENDORSEMENT_MONETIZATION_FORBIDDEN",
      field: "endorsementMonetized",
      adrOrSource: REFERRAL_BOUNTY_ADR,
      message: "Endorsement monetization rejected fail-closed (ADR-0022 / Banerjee 2013)",
    });
  }

  // ADR-2611071400 (G8): population ranking & wellbecoming-score coupling forbidden
  if (input.usesPopulationRanking === true) {
    violations.push({
      code: "POPULATION_RANKING_FORBIDDEN",
      field: "usesPopulationRanking",
      adrOrSource: `${NO_RANKING_ADR} (G8)`,
      message: "Population ranking rejected fail-closed (ADR-2611071400, G8)",
    });
  }
  if (input.wellbecomingCoupledToRewardOrCredit === true) {
    violations.push({
      code: "WELLBECOMING_REWARD_COUPLING_FORBIDDEN",
      field: "wellbecomingCoupledToRewardOrCredit",
      adrOrSource: `${NO_RANKING_ADR} (G8)`,
      message: "Coupling wellbecoming to reward/credit rejected fail-closed (ADR-2611071400, G8)",
    });
  }
  findForbiddenRankingKeys(input, "input", violations);

  // ADR-2608090200: free exit / zero lock-in
  if (input.lockInExitBarrier === true) {
    violations.push({
      code: "LOCK_IN_EXIT_BARRIER_FORBIDDEN",
      field: "lockInExitBarrier",
      adrOrSource: LOCK_IN_ADR,
      message: "Lock-in exit barrier rejected fail-closed (ADR-2608090200)",
    });
  }
  if (input.optOutSupported === false) {
    violations.push({
      code: "OPT_OUT_REQUIRED",
      field: "optOutSupported",
      adrOrSource: LOCK_IN_ADR,
      message: "Free withdrawal / opt-out must be supported (ADR-2608090200)",
    });
  }

  // Aral 2009: homophilyDiscount >= 0.50
  if (
    typeof input.homophilyDiscount !== "number" ||
    !Number.isFinite(input.homophilyDiscount) ||
    input.homophilyDiscount < NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR
  ) {
    violations.push({
      code: "HOMOPHILY_DISCOUNT_BELOW_FLOOR",
      field: "homophilyDiscount",
      adrOrSource: HOMOPHILY_SOURCE,
      message: `homophilyDiscount (${String(input.homophilyDiscount)}) must be finite and >= ${NETWORK_EFFECT_HOMOPHILY_DISCOUNT_FLOOR}`,
    });
  }

  // ADR-2608082300: monitorCost < 0.20 (and >= 0)
  if (
    typeof input.monitorCost !== "number" ||
    !Number.isFinite(input.monitorCost) ||
    input.monitorCost < 0 ||
    input.monitorCost >= NETWORK_EFFECT_MONITOR_COST_CEILING
  ) {
    violations.push({
      code: "MONITOR_COST_OUT_OF_BOUNDS",
      field: "monitorCost",
      adrOrSource: MONITOR_COST_ADR,
      message: `monitorCost (${String(input.monitorCost)}) must be finite, >= 0, and strictly < ${NETWORK_EFFECT_MONITOR_COST_CEILING}`,
    });
  }

  // AWAI-5196: explicit coordination overhead disclosure
  if (
    typeof input.coordinationOverheadPerActive !== "number" ||
    !Number.isFinite(input.coordinationOverheadPerActive) ||
    input.coordinationOverheadPerActive < 0
  ) {
    violations.push({
      code: "COORDINATION_OVERHEAD_UNDISCLOSED",
      field: "coordinationOverheadPerActive",
      adrOrSource: COORDINATION_OVERHEAD_SOURCE,
      message: `coordinationOverheadPerActive (${String(input.coordinationOverheadPerActive)}) must be explicitly disclosed as a finite number >= 0`,
    });
  }

  // app-moyoshi ADR-2606272100 contract shape (contract-bound-local-only)
  if (input.attendanceMintEnabled === true) {
    violations.push({
      code: "ATTENDANCE_MINT_FORBIDDEN",
      field: "attendanceMintEnabled",
      adrOrSource: `${MOYOSHI_ADR} (G2/G4)`,
      message: "Minting from attendance/turnout is forbidden under app-moyoshi ADR-2606272100",
    });
  }
  if (
    typeof input.decayWindowDays !== "number" ||
    !Number.isInteger(input.decayWindowDays) ||
    input.decayWindowDays <= 0
  ) {
    violations.push({
      code: "DECAY_WINDOW_DAYS_INVALID",
      field: "decayWindowDays",
      adrOrSource: `${MOYOSHI_ADR} (G4)`,
      message: `decayWindowDays (${String(input.decayWindowDays)}) must be a positive integer settle window`,
    });
  }
  if (input.requiresHumanHostSignoff === false) {
    violations.push({
      code: "HUMAN_HOST_SIGNOFF_REQUIRED",
      field: "requiresHumanHostSignoff",
      adrOrSource: `${MOYOSHI_ADR} (G1)`,
      message: "Human host sign-off cannot be disabled (ADR-2606272100 G1)",
    });
  }

  // ADR-0093 / G2 & Green-Cross ADR-2608130100
  if (input.storesPii === true) {
    violations.push({
      code: "PII_STORAGE_FORBIDDEN",
      field: "storesPii",
      adrOrSource: `${CREDENTIAL_CARDS_ADR} (G2)`,
      message: "Storing PII inside wakuwaku/kizuna role contract rejected fail-closed",
    });
  }
  if (input.egressPermitted === true) {
    violations.push({
      code: "EGRESS_FORBIDDEN",
      field: "egressPermitted",
      adrOrSource: GREEN_CROSS_ADR,
      message: "egressPermitted=true rejected fail-closed (ADR-2608130100)",
    });
  }

  // Preserve :capabilities boundaries (informational warnings without altering authority)
  if (input.capabilities) {
    for (const cap of input.capabilities) {
      if (cap.capability === "content.publish" && cap.decision === "autonomous") {
        warnings.push(
          `capability content.publish is :autonomous on ${input.roleKey}; verify narrow self-labelled fiction/factory exception`,
        );
      }
      if (cap.capability === "funds.move" && cap.decision !== "blocked") {
        violations.push({
          code: "FUNDS_MOVE_NOT_BLOCKED",
          field: "capabilities.funds.move",
          adrOrSource: REFERRAL_BOUNTY_ADR,
          message: `funds.move must remain :blocked (found :${cap.decision})`,
        });
      }
    }
  }

  if (mappingStatus === "unmapped") {
    warnings.push(`roleKey "${input.roleKey}" (kind="${input.roleKind}") has no mapped wakuwaku role class`);
  }

  const basePayload = {
    ok: violations.length === 0,
    decision: violations.length === 0 ? ("proposal-admitted" as const) : ("blocked" as const),
    schema: WAKUWAKU_KIZUNA_SCHEMA,
    roleKey: input.roleKey,
    businessId: input.businessId,
    businessKind: input.businessKind,
    roleKind: input.roleKind,
    mappedRoleClass,
    mappingStatus,
    boundMotifIds,
    motifProvenance: "external-concept-adaptation" as const,
    moyoshiBindingMode: MOYOSHI_BINDING_MODE,
    liveCrossRepoRpc: false as const,
    violations,
    warnings,
    ...AUTHORITY_INVARIANTS,
  };

  return {
    ...basePayload,
    evaluationDigest: sha256Canonical(basePayload),
  };
}

// ---------------------------------------------------------------------------
// Minimal deterministic read-only EDN parser (zero external deps, pure TS)
// Supports comments, strings, keywords, symbols, numbers, bools, nil,
// vectors, lists, sets, and maps — sufficient for businesses.edn,
// workforce.edn, fleet.edn, and yakuwari/*.edn.
// ---------------------------------------------------------------------------

type EdnKeyword = { readonly __edn: "keyword"; readonly value: string };
type EdnSymbol = { readonly __edn: "symbol"; readonly value: string };
type EdnSet = { readonly __edn: "set"; readonly items: EdnValue[] };
type EdnMap = { readonly __edn: "map"; readonly entries: Array<[EdnValue, EdnValue]> };
type EdnValue =
  | null
  | boolean
  | number
  | string
  | EdnKeyword
  | EdnSymbol
  | EdnSet
  | EdnMap
  | EdnValue[];

function isKeyword(v: EdnValue | undefined): v is EdnKeyword {
  return v !== null && typeof v === "object" && !Array.isArray(v) && "__edn" in v && v.__edn === "keyword";
}
function isEdnMap(v: EdnValue | undefined): v is EdnMap {
  return v !== null && typeof v === "object" && !Array.isArray(v) && "__edn" in v && v.__edn === "map";
}
function ednGet(map: EdnMap, key: string): EdnValue | undefined {
  for (const [k, v] of map.entries) {
    if (isKeyword(k) && k.value === key) return v;
  }
  return undefined;
}
function kwName(kw: EdnKeyword): string {
  const slash = kw.value.indexOf("/");
  return slash >= 0 ? kw.value.slice(slash + 1) : kw.value;
}
function asString(v: EdnValue | undefined): string | null {
  return typeof v === "string" ? v : null;
}
function asNumber(v: EdnValue | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function asBoolean(v: EdnValue | undefined): boolean | null {
  return typeof v === "boolean" ? v : null;
}
function asKeywordValue(v: EdnValue | undefined): string | null {
  return isKeyword(v) ? v.value : null;
}
function asKeywordShort(v: EdnValue | undefined): string | null {
  return isKeyword(v) ? kwName(v) : null;
}
function asArray(v: EdnValue | undefined): EdnValue[] {
  return Array.isArray(v) ? v : [];
}

function parseEdn(source: string): EdnValue {
  let pos = 0;
  const len = source.length;

  const isWs = (ch: string) => ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === ",";
  const isDelim = (ch: string) =>
    isWs(ch) || ch === "(" || ch === ")" || ch === "[" || ch === "]" || ch === "{" || ch === "}" || ch === "\"" || ch === ";";

  function skipWsAndComments() {
    while (pos < len) {
      const ch = source[pos];
      if (isWs(ch)) {
        pos += 1;
      } else if (ch === ";") {
        while (pos < len && source[pos] !== "\n") pos += 1;
      } else {
        break;
      }
    }
  }

  function readString(): string {
    pos += 1; // skip opening "
    let out = "";
    while (pos < len) {
      const ch = source[pos];
      if (ch === "\\") {
        pos += 1;
        const esc = source[pos];
        if (esc === "n") out += "\n";
        else if (esc === "r") out += "\r";
        else if (esc === "t") out += "\t";
        else if (esc === "\\") out += "\\";
        else if (esc === "\"") out += "\"";
        else out += esc ?? "";
        pos += 1;
      } else if (ch === "\"") {
        pos += 1;
        return out;
      } else {
        out += ch;
        pos += 1;
      }
    }
    throw new Error("Unterminated EDN string");
  }

  function readToken(): string {
    const start = pos;
    while (pos < len && !isDelim(source[pos])) pos += 1;
    return source.slice(start, pos);
  }

  function readValue(): EdnValue {
    skipWsAndComments();
    if (pos >= len) throw new Error("Unexpected EOF in EDN");
    const ch = source[pos];

    if (ch === "\"") return readString();

    if (ch === "[") {
      pos += 1;
      const items: EdnValue[] = [];
      while (true) {
        skipWsAndComments();
        if (pos >= len) throw new Error("Unterminated EDN vector");
        if (source[pos] === "]") {
          pos += 1;
          return items;
        }
        items.push(readValue());
      }
    }

    if (ch === "(") {
      pos += 1;
      const items: EdnValue[] = [];
      while (true) {
        skipWsAndComments();
        if (pos >= len) throw new Error("Unterminated EDN list");
        if (source[pos] === ")") {
          pos += 1;
          return items;
        }
        items.push(readValue());
      }
    }

    if (ch === "{") {
      pos += 1;
      const entries: Array<[EdnValue, EdnValue]> = [];
      while (true) {
        skipWsAndComments();
        if (pos >= len) throw new Error("Unterminated EDN map");
        if (source[pos] === "}") {
          pos += 1;
          return { __edn: "map", entries };
        }
        const k = readValue();
        skipWsAndComments();
        if (pos >= len || source[pos] === "}") throw new Error("Odd number of elements in EDN map");
        const v = readValue();
        entries.push([k, v]);
      }
    }

    if (ch === "#" && source[pos + 1] === "{") {
      pos += 2;
      const items: EdnValue[] = [];
      while (true) {
        skipWsAndComments();
        if (pos >= len) throw new Error("Unterminated EDN set");
        if (source[pos] === "}") {
          pos += 1;
          return { __edn: "set", items };
        }
        items.push(readValue());
      }
    }

    if (ch === "#" && source[pos + 1] === "_") {
      pos += 2;
      readValue(); // discard next form
      return readValue();
    }

    if (ch === ":") {
      pos += 1;
      const tok = readToken();
      return { __edn: "keyword", value: tok };
    }

    const tok = readToken();
    if (tok === "nil") return null;
    if (tok === "true") return true;
    if (tok === "false") return false;
    if (/^-?(?:\d+\.\d+|\d+)$/.test(tok)) return Number(tok);
    return { __edn: "symbol", value: tok };
  }

  const value = readValue();
  skipWsAndComments();
  return value;
}

// ---------------------------------------------------------------------------
// Repository audit: businesses.edn + workforce.edn + yakuwari/*.edn
// ---------------------------------------------------------------------------

export interface CapabilityBoundarySummary {
  readonly autonomous: number;
  readonly voiceRequired: number;
  readonly approvalRequired: number;
  readonly blocked: number;
  readonly autonomousPublish: boolean;
}

export interface AuditedRoleRecord {
  readonly roleKey: string;
  readonly businessId: string;
  readonly businessKind: BusinessDecompositionKind;
  readonly roleKind: string;
  readonly source: "authored" | "template-filled";
  readonly botRole: string | null;
  readonly wakuwakuRoleClass: WakuwakuRoleClass;
  readonly mappingStatus: "mapped" | "unmapped";
  readonly boundMotifIds: readonly string[];
  readonly networkEffectPolicyRef: string | null;
  readonly policyRefSource: "authored" | "template" | "none";
  readonly capabilitySummary: CapabilityBoundarySummary;
  readonly gaps: readonly string[];
}

export interface AuditedBusinessRecord {
  readonly businessId: string;
  readonly name: string;
  readonly repo: string;
  readonly domain: string | null;
  readonly decompositionKind: BusinessDecompositionKind;
  readonly declaredRoleCount: number;
  readonly authoredRoleCount: number;
  readonly templateFilledRoleCount: number;
  readonly missingRoleCount: number;
  readonly absentDeclaredCount: number;
  readonly policyRefBoundEffectiveCount: number;
  readonly growthSupportOrStewardCount: number;
  readonly growthSupportOrStewardBoundCount: number;
  readonly roleClassCounts: Readonly<Record<string, number>>;
  readonly capabilityBoundaries: {
    readonly voiceRequired: number;
    readonly approvalRequired: number;
    readonly blocked: number;
    readonly autonomousPublishRoles: readonly string[];
  };
  readonly gaps: readonly string[];
}

export interface WakuwakuAuditGap {
  readonly code: string;
  readonly businessId: string;
  readonly roleKey: string | null;
  readonly detail: string;
}

export interface EdnContractDefaultsSummary {
  readonly settleWindowDays: number | null;
  readonly settleWindowDefaultSource: string | null;
  readonly coordinationOverheadPerActive: number | null;
  readonly coordinationOverheadDefaultSource: string | null;
  readonly provenance: string | null;
  readonly empiricalPrimaryMeasurement: boolean | null;
  readonly proposalOnly: boolean | null;
  readonly grantsAuthority: boolean | null;
  readonly dataEqualsAuthority: boolean | null;
}

export interface WakuwakuOrgAuditReport {
  readonly schema: typeof WAKUWAKU_KIZUNA_SCHEMA;
  readonly repo: typeof REPO_FULL_NAME;
  readonly issue: typeof WAKUWAKU_WAVE3_ISSUE;
  readonly parentIssue: typeof WAKUWAKU_YAKUWARI_ISSUE;
  readonly ledger: typeof WAKUWAKU_PARENT_ISSUE;
  readonly botItem: typeof WAKUWAKU_WAVE3_BOT_ITEM;
  readonly handanScope: typeof WAKUWAKU_WAVE3_HANDAN_SCOPE;
  readonly upstreamContracts: {
    readonly wellbecomingNetworkEffect: typeof WELLBECOMING_NETWORK_EFFECT_SCHEMA;
    readonly wellbecomingIssue: typeof WELLBECOMING_NETWORK_EFFECT_ISSUE;
    readonly wellbecomingLedger: typeof WELLBECOMING_NETWORK_EFFECT_LEDGER;
    readonly wakuwakuOrgDesign: typeof WAKUWAKU_ORG_UPSTREAM_SCHEMA;
    readonly wakuwakuOrgPr: typeof WAKUWAKU_ORG_UPSTREAM_PR;
    readonly moyoshiContract: MoyoshiContractShape;
  };
  readonly authorityInvariants: typeof AUTHORITY_INVARIANTS;
  readonly businessesEdnHasWellbecomingPolicy: boolean;
  readonly businessesEdnHasWakuwakuContract: boolean;
  readonly ednContractDefaults: EdnContractDefaultsSummary;
  readonly summary: {
    readonly totalBusinesses: number;
    readonly totalDeclaredRoles: number;
    readonly totalAuthoredRoles: number;
    readonly totalTemplateFilledRoles: number;
    readonly totalEffectiveRoles: number;
    readonly totalMissingRoles: number;
    readonly totalAbsentDeclared: number;
    readonly totalMappedRoles: number;
    readonly totalUnmappedRoles: number;
    readonly totalPolicyRefBoundAuthored: number;
    readonly totalPolicyRefBoundEffective: number;
    readonly totalGrowthSupportOrStewardRoles: number;
    readonly totalGrowthSupportOrStewardPolicyRefBound: number;
    readonly totalCapabilityGatedRoles: number;
    readonly businessDecompositionCounts: Readonly<Record<string, number>>;
    readonly roleClassCounts: Readonly<Record<string, number>>;
    readonly gapCounts: Readonly<Record<string, number>>;
  };
  readonly businesses: readonly AuditedBusinessRecord[];
  readonly roles: readonly AuditedRoleRecord[];
  readonly gaps: readonly WakuwakuAuditGap[];
  readonly motifs: readonly WakuwakuMotifBinding[];
  readonly auditDigest: string;
}

function summarizeCapabilities(capsValue: EdnValue | undefined): CapabilityBoundarySummary {
  let autonomous = 0;
  let voiceRequired = 0;
  let approvalRequired = 0;
  let blocked = 0;
  let autonomousPublish = false;

  for (const item of asArray(capsValue)) {
    if (!isEdnMap(item)) continue;
    const cap = asKeywordShort(ednGet(item, "capability"));
    const dec = asKeywordShort(ednGet(item, "decision"));
    if (dec === "autonomous") autonomous += 1;
    else if (dec === "voice-required") voiceRequired += 1;
    else if (dec === "approval-required") approvalRequired += 1;
    else if (dec === "blocked") blocked += 1;
    if (cap === "content.publish" && dec === "autonomous") autonomousPublish = true;
  }

  return { autonomous, voiceRequired, approvalRequired, blocked, autonomousPublish };
}

function incrementCount(map: Record<string, number>, key: string): void {
  map[key] = (map[key] ?? 0) + 1;
}

/**
 * Read-only audit across the repository's real `businesses.edn`, `workforce.edn`,
 * and `yakuwari/*.edn` files. Deterministic byte-for-byte (no wall-clock fields).
 */
export function evaluateWakuwakuOrgAudit(
  repoRoot: string = join(import.meta.dirname, ".."),
): WakuwakuOrgAuditReport {
  const businessesEdn = parseEdn(readFileSync(join(repoRoot, "businesses.edn"), "utf8"));
  const workforceEdn = parseEdn(readFileSync(join(repoRoot, "workforce.edn"), "utf8"));
  if (!isEdnMap(businessesEdn)) throw new Error("businesses.edn root must be an EDN map");
  if (!isEdnMap(workforceEdn)) throw new Error("workforce.edn root must be an EDN map");

  const businessesEdnHasWellbecomingPolicy =
    ednGet(businessesEdn, "awai.businesses/wellbecoming-network-effect") !== undefined;

  const rawWakuwakuContract = ednGet(businessesEdn, "awai.businesses/wakuwaku-kizuna-contract");
  const businessesEdnHasWakuwakuContract = isEdnMap(rawWakuwakuContract);
  const rawMoyoshiContract = businessesEdnHasWakuwakuContract
    ? ednGet(rawWakuwakuContract, "moyoshi-contract")
    : undefined;
  const rawCoordOverhead = businessesEdnHasWakuwakuContract
    ? ednGet(rawWakuwakuContract, "coordination-overhead")
    : undefined;

  const ednContractDefaults: EdnContractDefaultsSummary = {
    settleWindowDays: isEdnMap(rawMoyoshiContract)
      ? asNumber(ednGet(rawMoyoshiContract, "settle-window-days"))
      : null,
    settleWindowDefaultSource: isEdnMap(rawMoyoshiContract)
      ? asString(ednGet(rawMoyoshiContract, "default-source"))
      : null,
    coordinationOverheadPerActive: isEdnMap(rawCoordOverhead)
      ? asNumber(ednGet(rawCoordOverhead, "coordination-overhead-per-active"))
      : null,
    coordinationOverheadDefaultSource: isEdnMap(rawCoordOverhead)
      ? asString(ednGet(rawCoordOverhead, "default-source"))
      : null,
    provenance: businessesEdnHasWakuwakuContract
      ? asString(ednGet(rawWakuwakuContract, "provenance"))
      : null,
    empiricalPrimaryMeasurement: businessesEdnHasWakuwakuContract
      ? asBoolean(ednGet(rawWakuwakuContract, "empirical-primary-measurement"))
      : null,
    proposalOnly: businessesEdnHasWakuwakuContract
      ? asBoolean(ednGet(rawWakuwakuContract, "proposal-only"))
      : null,
    grantsAuthority: businessesEdnHasWakuwakuContract
      ? asBoolean(ednGet(rawWakuwakuContract, "grants-authority"))
      : null,
    dataEqualsAuthority: businessesEdnHasWakuwakuContract
      ? asBoolean(ednGet(rawWakuwakuContract, "data-equals-authority"))
      : null,
  };

  const templatesMap = new Map<string, EdnMap>();
  const rawTemplates = ednGet(workforceEdn, "awai.workforce/templates");
  if (isEdnMap(rawTemplates)) {
    for (const [k, v] of rawTemplates.entries) {
      if (isKeyword(k) && isEdnMap(v)) {
        templatesMap.set(kwName(k), v);
      }
    }
  }

  const yakuwariDir = join(repoRoot, "yakuwari");
  const yakuwariFiles = readdirSync(yakuwariDir)
    .filter((f) => f.endsWith(".edn"))
    .sort();

  const authoredByKey = new Map<string, EdnMap>();
  for (const file of yakuwariFiles) {
    const parsed = parseEdn(readFileSync(join(yakuwariDir, file), "utf8"));
    for (const entry of asArray(parsed)) {
      if (!isEdnMap(entry)) continue;
      const id = asKeywordValue(ednGet(entry, "yakuwari/id"));
      if (id) authoredByKey.set(id, entry);
    }
  }

  const rawBusinesses = asArray(ednGet(businessesEdn, "awai.businesses/businesses"));
  const auditedBusinesses: AuditedBusinessRecord[] = [];
  const auditedRoles: AuditedRoleRecord[] = [];
  const allGaps: WakuwakuAuditGap[] = [];

  const businessDecompositionCounts: Record<string, number> = {};
  const roleClassCounts: Record<string, number> = {};
  const gapCounts: Record<string, number> = {};

  let totalDeclaredRoles = 0;
  let totalAuthoredRoles = 0;
  let totalTemplateFilledRoles = 0;
  let totalMissingRoles = 0;
  let totalAbsentDeclared = 0;
  let totalMappedRoles = 0;
  let totalUnmappedRoles = 0;
  let totalPolicyRefBoundAuthored = 0;
  let totalPolicyRefBoundEffective = 0;
  let totalGrowthSupportOrStewardRoles = 0;
  let totalGrowthSupportOrStewardPolicyRefBound = 0;
  let totalCapabilityGatedRoles = 0;

  const pushGap = (gap: WakuwakuAuditGap, bizGaps: string[], roleGaps?: string[]) => {
    allGaps.push(gap);
    incrementCount(gapCounts, gap.code);
    bizGaps.push(gap.code);
    if (roleGaps) roleGaps.push(gap.code);
  };

  for (const rawBiz of rawBusinesses) {
    if (!isEdnMap(rawBiz)) continue;
    const businessId = asKeywordShort(ednGet(rawBiz, "business/id")) ?? "unknown";
    const name = asString(ednGet(rawBiz, "business/name")) ?? businessId;
    const repo = asString(ednGet(rawBiz, "business/repo")) ?? "unknown";
    const domain = asString(ednGet(rawBiz, "business/domain"));
    const decompositionKind = classifyBusinessDecomposition(businessId);
    const declaredKinds = asArray(ednGet(rawBiz, "business/roles"))
      .map((r) => asKeywordShort(r))
      .filter((r): r is string => r !== null);
    const absentDeclaredCount = asArray(ednGet(rawBiz, "business/roles-absent")).length;

    incrementCount(businessDecompositionCounts, decompositionKind);
    totalDeclaredRoles += declaredKinds.length;
    totalAbsentDeclared += absentDeclaredCount;

    const bizRoleClassCounts: Record<string, number> = {};
    const bizGaps: string[] = [];
    const autonomousPublishRoles: string[] = [];
    let authoredRoleCount = 0;
    let templateFilledRoleCount = 0;
    let missingRoleCount = 0;
    let policyRefBoundEffectiveCount = 0;
    let growthSupportOrStewardCount = 0;
    let growthSupportOrStewardBoundCount = 0;
    let voiceRequired = 0;
    let approvalRequired = 0;
    let blocked = 0;

    for (const roleKind of declaredKinds) {
      const roleKey = `${businessId}/${roleKind}`;
      const authored = authoredByKey.get(roleKey);
      const template = templatesMap.get(roleKind);

      if (!authored && !template) {
        missingRoleCount += 1;
        totalMissingRoles += 1;
        pushGap(
          {
            code: "missing-role-definition",
            businessId,
            roleKey,
            detail: `Declared role ${roleKey} has neither an authored yakuwari/*.edn entry nor a workforce.edn template`,
          },
          bizGaps,
        );
        continue;
      }

      const source: "authored" | "template-filled" = authored ? "authored" : "template-filled";
      const effectiveMap = (authored ?? template) as EdnMap;
      if (source === "authored") {
        authoredRoleCount += 1;
        totalAuthoredRoles += 1;
      } else {
        templateFilledRoleCount += 1;
        totalTemplateFilledRoles += 1;
      }

      const botRole = asKeywordShort(ednGet(effectiveMap, "bot/role"));
      const wakuwakuRoleClass = classifyYakuwariRole(roleKind, botRole);
      const mappingStatus = wakuwakuRoleClass === "unmapped" ? "unmapped" : "mapped";
      const boundMotifIds = defaultMotifsForRoleClass(wakuwakuRoleClass);

      incrementCount(roleClassCounts, wakuwakuRoleClass);
      incrementCount(bizRoleClassCounts, wakuwakuRoleClass);
      if (mappingStatus === "mapped") totalMappedRoles += 1;
      else totalUnmappedRoles += 1;

      const policyRef = asString(ednGet(effectiveMap, "yakuwari/network-effect-policy-ref"));
      const policyRefSource: "authored" | "template" | "none" = policyRef
        ? source === "authored"
          ? "authored"
          : "template"
        : "none";

      if (policyRef) {
        policyRefBoundEffectiveCount += 1;
        totalPolicyRefBoundEffective += 1;
        if (source === "authored") totalPolicyRefBoundAuthored += 1;
      }

      const isGrowthSupportOrSteward =
        wakuwakuRoleClass === "role-cluster-support" || wakuwakuRoleClass === "steward-memory";
      const roleGaps: string[] = [];

      if (isGrowthSupportOrSteward) {
        growthSupportOrStewardCount += 1;
        totalGrowthSupportOrStewardRoles += 1;
        if (policyRef) {
          growthSupportOrStewardBoundCount += 1;
          totalGrowthSupportOrStewardPolicyRefBound += 1;
        } else if (wakuwakuRoleClass === "role-cluster-support") {
          pushGap(
            {
              code: "missing-policy-ref-on-authored-growth-support",
              businessId,
              roleKey,
              detail: `Authored ${roleKey} overrides workforce.edn template and omits :yakuwari/network-effect-policy-ref`,
            },
            bizGaps,
            roleGaps,
          );
        } else {
          pushGap(
            {
              code: "missing-policy-ref-on-creative-steward",
              businessId,
              roleKey,
              detail: `Creative -ka steward ${roleKey} omits :yakuwari/network-effect-policy-ref`,
            },
            bizGaps,
            roleGaps,
          );
        }
      }

      if (mappingStatus === "unmapped") {
        pushGap(
          {
            code: "unmapped-role-class",
            businessId,
            roleKey,
            detail: `Role ${roleKey} (bot/role=${botRole ?? "nil"}) has no mapped wakuwaku role class`,
          },
          bizGaps,
          roleGaps,
        );
      }

      const capabilitySummary = summarizeCapabilities(ednGet(effectiveMap, "yakuwari/capabilities"));
      voiceRequired += capabilitySummary.voiceRequired;
      approvalRequired += capabilitySummary.approvalRequired;
      blocked += capabilitySummary.blocked;
      if (
        capabilitySummary.voiceRequired > 0 ||
        capabilitySummary.approvalRequired > 0 ||
        capabilitySummary.blocked > 0
      ) {
        totalCapabilityGatedRoles += 1;
      }
      if (capabilitySummary.autonomousPublish) {
        autonomousPublishRoles.push(roleKey);
        pushGap(
          {
            code: "autonomous-publish-capability",
            businessId,
            roleKey,
            detail: `${roleKey} declares :content.publish :autonomous (verify narrow fiction/factory exception against fleet ceiling)`,
          },
          bizGaps,
          roleGaps,
        );
      }

      auditedRoles.push({
        roleKey,
        businessId,
        businessKind: decompositionKind,
        roleKind,
        source,
        botRole,
        wakuwakuRoleClass,
        mappingStatus,
        boundMotifIds,
        networkEffectPolicyRef: policyRef,
        policyRefSource,
        capabilitySummary,
        gaps: roleGaps,
      });
    }

    auditedBusinesses.push({
      businessId,
      name,
      repo,
      domain,
      decompositionKind,
      declaredRoleCount: declaredKinds.length,
      authoredRoleCount,
      templateFilledRoleCount,
      missingRoleCount,
      absentDeclaredCount,
      policyRefBoundEffectiveCount,
      growthSupportOrStewardCount,
      growthSupportOrStewardBoundCount,
      roleClassCounts: bizRoleClassCounts,
      capabilityBoundaries: {
        voiceRequired,
        approvalRequired,
        blocked,
        autonomousPublishRoles,
      },
      gaps: [...new Set(bizGaps)].sort(),
    });
  }

  // Repo-wide contract checks: verify businesses.edn encodes moyoshi
  // settle-window-days and AWAI-5196 coordination-overhead-per-active with
  // matching contract defaults and honest epistemic/authority invariants.
  if (ednContractDefaults.settleWindowDays === null) {
    allGaps.push({
      code: "missing-edn-moyoshi-decay-window",
      businessId: "*",
      roleKey: null,
      detail:
        "businesses.edn :awai.businesses/wakuwaku-kizuna-contract :moyoshi-contract :settle-window-days is missing; enforced only at OSDK policy layer.",
    });
    incrementCount(gapCounts, "missing-edn-moyoshi-decay-window");
  } else if (
    !Number.isInteger(ednContractDefaults.settleWindowDays) ||
    ednContractDefaults.settleWindowDays !== MOYOSHI_CONTRACT_DEFAULT_SETTLE_WINDOW_DAYS ||
    ednContractDefaults.settleWindowDefaultSource !== CONTRACT_DEFAULT_PROVENANCE
  ) {
    allGaps.push({
      code: "invalid-edn-moyoshi-decay-window",
      businessId: "*",
      roleKey: null,
      detail: `businesses.edn settle-window-days (${String(ednContractDefaults.settleWindowDays)}) or default-source (${String(ednContractDefaults.settleWindowDefaultSource)}) disagrees with contract default ${MOYOSHI_CONTRACT_DEFAULT_SETTLE_WINDOW_DAYS} (${CONTRACT_DEFAULT_PROVENANCE}).`,
    });
    incrementCount(gapCounts, "invalid-edn-moyoshi-decay-window");
  }

  if (ednContractDefaults.coordinationOverheadPerActive === null) {
    allGaps.push({
      code: "missing-edn-coordination-overhead",
      businessId: "*",
      roleKey: null,
      detail:
        "businesses.edn :awai.businesses/wakuwaku-kizuna-contract :coordination-overhead :coordination-overhead-per-active is missing; enforced only at OSDK policy layer.",
    });
    incrementCount(gapCounts, "missing-edn-coordination-overhead");
  } else if (
    ednContractDefaults.coordinationOverheadPerActive !== COORDINATION_OVERHEAD_SCENARIO_REF ||
    ednContractDefaults.coordinationOverheadDefaultSource !== CONTRACT_DEFAULT_PROVENANCE
  ) {
    allGaps.push({
      code: "invalid-edn-coordination-overhead",
      businessId: "*",
      roleKey: null,
      detail: `businesses.edn coordination-overhead-per-active (${String(ednContractDefaults.coordinationOverheadPerActive)}) or default-source (${String(ednContractDefaults.coordinationOverheadDefaultSource)}) disagrees with contract default ${COORDINATION_OVERHEAD_SCENARIO_REF} (${CONTRACT_DEFAULT_PROVENANCE}).`,
    });
    incrementCount(gapCounts, "invalid-edn-coordination-overhead");
  }

  if (
    businessesEdnHasWakuwakuContract &&
    (ednContractDefaults.provenance !== CONTRACT_DEFAULT_PROVENANCE ||
      ednContractDefaults.empiricalPrimaryMeasurement !== false ||
      ednContractDefaults.proposalOnly !== true ||
      ednContractDefaults.grantsAuthority !== false ||
      ednContractDefaults.dataEqualsAuthority !== false)
  ) {
    allGaps.push({
      code: "invalid-edn-contract-invariants",
      businessId: "*",
      roleKey: null,
      detail:
        "businesses.edn :awai.businesses/wakuwaku-kizuna-contract must declare provenance=contract-default-from-AWAI-5196-and-ADR-2606272100, empirical-primary-measurement=false, proposal-only=true, grants-authority=false, data-equals-authority=false.",
    });
    incrementCount(gapCounts, "invalid-edn-contract-invariants");
  }

  auditedBusinesses.sort((a, b) => a.businessId.localeCompare(b.businessId));
  auditedRoles.sort((a, b) => a.roleKey.localeCompare(b.roleKey));
  allGaps.sort((a, b) =>
    `${a.code}|${a.businessId}|${a.roleKey ?? ""}`.localeCompare(
      `${b.code}|${b.businessId}|${b.roleKey ?? ""}`,
    ),
  );

  const reportWithoutDigest = {
    schema: WAKUWAKU_KIZUNA_SCHEMA,
    repo: REPO_FULL_NAME,
    issue: WAKUWAKU_WAVE3_ISSUE,
    parentIssue: WAKUWAKU_YAKUWARI_ISSUE,
    ledger: WAKUWAKU_PARENT_ISSUE,
    botItem: WAKUWAKU_WAVE3_BOT_ITEM,
    handanScope: WAKUWAKU_WAVE3_HANDAN_SCOPE,
    upstreamContracts: {
      wellbecomingNetworkEffect: WELLBECOMING_NETWORK_EFFECT_SCHEMA,
      wellbecomingIssue: WELLBECOMING_NETWORK_EFFECT_ISSUE,
      wellbecomingLedger: WELLBECOMING_NETWORK_EFFECT_LEDGER,
      wakuwakuOrgDesign: WAKUWAKU_ORG_UPSTREAM_SCHEMA,
      wakuwakuOrgPr: WAKUWAKU_ORG_UPSTREAM_PR,
      moyoshiContract: DEFAULT_MOYOSHI_CONTRACT_SHAPE,
    },
    authorityInvariants: AUTHORITY_INVARIANTS,
    businessesEdnHasWellbecomingPolicy,
    businessesEdnHasWakuwakuContract,
    ednContractDefaults,
    summary: {
      totalBusinesses: auditedBusinesses.length,
      totalDeclaredRoles,
      totalAuthoredRoles,
      totalTemplateFilledRoles,
      totalEffectiveRoles: totalAuthoredRoles + totalTemplateFilledRoles,
      totalMissingRoles,
      totalAbsentDeclared,
      totalMappedRoles,
      totalUnmappedRoles,
      totalPolicyRefBoundAuthored,
      totalPolicyRefBoundEffective,
      totalGrowthSupportOrStewardRoles,
      totalGrowthSupportOrStewardPolicyRefBound,
      totalCapabilityGatedRoles,
      businessDecompositionCounts,
      roleClassCounts,
      gapCounts,
    },
    businesses: auditedBusinesses,
    roles: auditedRoles,
    gaps: allGaps,
    motifs: WAKUWAKU_MOTIF_BINDINGS,
  };

  return {
    ...reportWithoutDigest,
    auditDigest: sha256Canonical(reportWithoutDigest),
  };
}
