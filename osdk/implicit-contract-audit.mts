/**
 * Wave 6a: Implicit Contract Audit for `network-awai/app-yakuwari`
 * (AWAI-5219, parent AWAI-5198, ledger AWAI-5196, Bot Item 1918,
 * Handan Scope codex:AWAI-5219).
 *
 * Pure, read-only, deterministic TypeScript (.mts) audit reusing
 * `evaluateWakuwakuOrgAudit` from `./wakuwaku-kizuna-policy.mts` without
 * modifying any EDN file or existing policy module.
 *
 * Five audits:
 *   1. Rules-in-Form vs Rules-in-Use Gap across all 27 businesses / 162 roles.
 *   2. Ostrom 8 Institutional Design Principles Coverage (truthful, observable
 *      signals only — never fabricating 8/8 coverage).
 *   3. Incomplete-Contract Reference-Point / Shading Risk (Hart & Moore 2008)
 *      & Sludge / Approval-Friction Audit (`a/(v+a+b)`, `b/(v+a+b)`, `v/(v+a+b)`,
 *      zero-gate detection, contract-default-unmeasured provenance check).
 *   4. Motivational Crowding-Out Fail-Closed Evaluator (Gneezy & Rustichini 2000,
 *      Bowles 2016, ADR-0022, ADR-2611071400 G8, ADR-2606272100 G2/G4).
 *   5. JUN-1848 Structured Contract-Review Proposals separating observedFacts
 *      from hypotheses with `grantsPermissionToModify: false`.
 *
 * Authority & Epistemic invariants:
 *   - proposalOnly: true, grantsAuthority: false, dataEqualsAuthority: false.
 *   - Zero secrets, zero PII (ADR-0093, G2). Zero .sh/.mjs scripts.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  CREDENTIAL_CARDS_ADR,
  LOCK_IN_ADR,
  NO_RANKING_ADR,
  REFERRAL_BOUNTY_ADR,
  REPO_FULL_NAME,
} from "./constants.mts";
import {
  AUTHORITY_INVARIANTS,
  CONTRACT_DEFAULT_PROVENANCE,
  MOYOSHI_ADR,
  WAKUWAKU_PARENT_ISSUE,
  WAKUWAKU_WAVE3_ISSUE,
  evaluateWakuwakuOrgAudit,
  type AuditedBusinessRecord,
  type AuditedRoleRecord,
  type BusinessDecompositionKind,
  type WakuwakuOrgAuditReport,
} from "./wakuwaku-kizuna-policy.mts";

export const IMPLICIT_CONTRACT_AUDIT_SCHEMA = "awai.implicit-contract-audit.osdk.v1" as const;
export const IMPLICIT_CONTRACT_AUDIT_ISSUE = "AWAI-5219" as const;
export const IMPLICIT_CONTRACT_AUDIT_PARENT_ISSUE = WAKUWAKU_WAVE3_ISSUE;
export const IMPLICIT_CONTRACT_AUDIT_LEDGER = WAKUWAKU_PARENT_ISSUE;
export const IMPLICIT_CONTRACT_AUDIT_JUN1848_REF = "JUN-1848" as const;
export const IMPLICIT_CONTRACT_AUDIT_BOT_ITEM = 1918 as const;
export const IMPLICIT_CONTRACT_AUDIT_HANDAN_SCOPE = "codex:AWAI-5219" as const;

/**
 * Deterministic policy-shape thresholds for Audit 1 & Audit 3.
 * These are audit triage heuristics, NOT empirical measurements of delay or loss.
 */
export const AUDIT_THRESHOLDS = {
  overrideDivergenceHigh: 0.75,
  overrideDivergenceModerate: 0.4,
  approvalBottleneckRatio: 0.7,
  approvalBottleneckMinCount: 6,
  blockedHeavyRatio: 0.4,
  blockedHeavyMinCount: 4,
} as const;

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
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

function readOptionalText(repoRoot: string, relPath: string): string {
  const full = join(repoRoot, relPath);
  if (!existsSync(full)) return "";
  return readFileSync(full, "utf8");
}

function countNonCommentLines(text: string): number {
  let count = 0;
  for (const raw of text.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (trimmed.length === 0 || trimmed.startsWith(";")) continue;
    count += 1;
  }
  return count;
}

function fileByteSize(repoRoot: string, relPath: string): number {
  const full = join(repoRoot, relPath);
  if (!existsSync(full)) return 0;
  return statSync(full).size;
}

// ---------------------------------------------------------------------------
// Observable auxiliary repo signals (read-only)
// ---------------------------------------------------------------------------

export interface RepoObservableSignals {
  readonly fleetHasCapabilityCeiling: boolean;
  readonly fleetHasCrossBusinessBlocked: boolean;
  readonly fleetHasPrincipal: boolean;
  readonly fleetHasGlobalWip: boolean;
  readonly fleetHasJournalConfig: boolean;
  readonly fleetHasTieBreak: boolean;
  readonly fleetContentPublishCeilingVoiceRequired: boolean;
  readonly registryHasCeilingNarrowings: boolean;
  readonly loopHasObserve: boolean;
  readonly repositoryRulesHasAuthorityLibrary: boolean;
  readonly constantsHasCrossOntologyLinks: boolean;
  readonly journalCurrentBytes: number;
  readonly journalCurrentEntries: number;
  readonly journalProposalsBytes: number;
  readonly journalProposalsEntries: number;
  readonly journalRunsExists: boolean;
  readonly journalRolloverNotImplemented: boolean;
  readonly profilesDeclaresIgnoredRunnersNote: boolean;
  readonly profilesByKeyCount: number;
  readonly workforceDeclaresCadenceDivergenceNote: boolean;
  readonly businessesHasOrganizationTenantSplit: boolean;
  readonly hasGraduatedSanctionLadderInEdn: boolean;
  readonly hasCollectiveChoiceRuleInEdn: boolean;
  readonly hasConflictResolutionVenueInEdn: boolean;
  readonly hasPerBusinessEmpiricalOverheadMeasurement: boolean;
  readonly hasPerBusinessEmpiricalSettleWindowMeasurement: boolean;
  readonly etzhayyimParityTestExists: boolean;
}

export function collectRepoObservableSignals(repoRoot: string): RepoObservableSignals {
  const fleetText = readOptionalText(repoRoot, "fleet.edn");
  const businessesText = readOptionalText(repoRoot, "businesses.edn");
  const workforceText = readOptionalText(repoRoot, "workforce.edn");
  const profilesText = readOptionalText(repoRoot, "profiles.edn");
  const registryText = readOptionalText(repoRoot, "src/awai/registry.cljk");
  const loopText = readOptionalText(repoRoot, "src/awai/loop.cljk");
  const repoRulesText = readOptionalText(repoRoot, "resources/repository-rules.edn");
  const constantsText = readOptionalText(repoRoot, "osdk/constants.mts");
  const journalReadmeText = readOptionalText(repoRoot, "journal/README.md");
  const journalCurrentText = readOptionalText(repoRoot, "journal/current.edn");
  const journalProposalsText = readOptionalText(repoRoot, "journal/proposals.edn");
  const yakuwariDomainStewardCheck = readOptionalText(repoRoot, "yakuwari/cloud-itonami.edn");

  const combinedEdnContracts = `${fleetText}\n${businessesText}\n${workforceText}\n${profilesText}\n${yakuwariDomainStewardCheck}`;

  // Count explicitly mapped entries under :awai.profiles/by-key
  const byKeyStart = profilesText.indexOf(":awai.profiles/by-key");
  const byKeySlice = byKeyStart >= 0 ? profilesText.slice(byKeyStart) : "";
  const byKeyMatches = byKeySlice.match(/"[^"]+\/[^"]+"\s+:[a-z0-9-]+/g);

  return {
    fleetHasCapabilityCeiling: fleetText.includes(":awai.fleet/capability-ceiling"),
    fleetHasCrossBusinessBlocked: fleetText.includes(":cross-business :blocked"),
    fleetHasPrincipal: fleetText.includes(":awai.fleet/principal"),
    fleetHasGlobalWip: fleetText.includes(":global-wip"),
    fleetHasJournalConfig: fleetText.includes(":awai.fleet/journal"),
    fleetHasTieBreak: fleetText.includes(":tie-break :oldest-dispatch"),
    fleetContentPublishCeilingVoiceRequired: /:content\.publish\s+:voice-required/.test(fleetText),
    registryHasCeilingNarrowings: registryText.includes("defn ceiling-narrowings"),
    loopHasObserve: loopText.includes("(defn observe"),
    repositoryRulesHasAuthorityLibrary: repoRulesText.includes(':authority-library "kotoba-lang/yakuwari"'),
    constantsHasCrossOntologyLinks: constantsText.includes("export const CROSS_ONTOLOGY_LINKS"),
    journalCurrentBytes: fileByteSize(repoRoot, "journal/current.edn"),
    journalCurrentEntries: countNonCommentLines(journalCurrentText),
    journalProposalsBytes: fileByteSize(repoRoot, "journal/proposals.edn"),
    journalProposalsEntries: countNonCommentLines(journalProposalsText),
    journalRunsExists: existsSync(join(repoRoot, "journal/runs.edn")),
    journalRolloverNotImplemented: journalReadmeText.includes("Rollover is not implemented yet"),
    profilesDeclaresIgnoredRunnersNote: profilesText.includes("the fleet has never read it"),
    profilesByKeyCount: byKeyMatches ? byKeyMatches.length : 0,
    workforceDeclaresCadenceDivergenceNote: workforceText.includes(
      "read the real\n;; interval off `resident-job.next-run-at`, never off this table",
    ),
    businessesHasOrganizationTenantSplit: businessesText.includes(':business/organization "etzhayyim"'),
    // Strict checks: only flip true if actual structured EDN keys exist (never prose wishes)
    hasGraduatedSanctionLadderInEdn: /:sanction-ladder|:graduated-sanctions/.test(combinedEdnContracts),
    hasCollectiveChoiceRuleInEdn: /:collective-choice|:amendment-quorum|:ratification-rule/.test(
      combinedEdnContracts,
    ),
    hasConflictResolutionVenueInEdn: /:dispute-resolution|:appeal-path|:arbitration-venue/.test(
      combinedEdnContracts,
    ),
    hasPerBusinessEmpiricalOverheadMeasurement:
      /:empirical-coordination-overhead-measured\s+true/.test(businessesText),
    hasPerBusinessEmpiricalSettleWindowMeasurement:
      /:empirical-settle-window-measured\s+true/.test(businessesText),
    etzhayyimParityTestExists: existsSync(join(repoRoot, "test/awai/etzhayyim_parity_test.cljk")),
  };
}

// ---------------------------------------------------------------------------
// Audit 1: Rules-in-Form vs Rules-in-Use Gap
// ---------------------------------------------------------------------------

export type DivergenceRiskBand = "high" | "moderate" | "low" | "template-pure";

export interface FormVsUseBusinessGap {
  readonly businessId: string;
  readonly decompositionKind: BusinessDecompositionKind;
  readonly declaredRoleCount: number;
  readonly templateFilledRoleCount: number;
  readonly authoredRoleCount: number;
  readonly absentDeclaredCount: number;
  readonly capabilityGatedRoleCount: number;
  readonly zeroGateRoleCount: number;
  readonly autonomousPublishCount: number;
  readonly autonomousPublishRoles: readonly string[];
  readonly overrideRatio: number;
  readonly divergenceRiskBand: DivergenceRiskBand;
}

export interface DocumentedFormVsUseDivergence {
  readonly divergenceId: string;
  readonly category:
    | "ceiling-vs-role-text"
    | "prose-gate-vs-edn-decision"
    | "declared-runner-vs-profile-default"
    | "declared-cadence-vs-scheduler-reality"
    | "declared-journal-vs-empty-log";
  readonly sourceRef: string;
  readonly formStatement: string;
  readonly useReality: string;
  readonly affectedRoles: readonly string[];
  readonly severity: "high" | "moderate" | "informational";
}

export interface FormVsUseAuditResult {
  readonly summary: {
    readonly totalBusinesses: number;
    readonly totalDeclaredRoles: number;
    readonly totalTemplateFilledRoles: number;
    readonly totalAuthoredRoles: number;
    readonly totalEffectiveRoles: number;
    readonly totalMissingRoles: number;
    readonly totalDeclaredAbsentRoles: number;
    readonly totalCapabilityGatedRoles: number;
    readonly totalZeroGateRoles: number;
    readonly totalAutonomousPublishExceptions: number;
    readonly overallOverrideRatio: number;
    readonly divergenceRiskCounts: Readonly<Record<DivergenceRiskBand, number>>;
  };
  readonly zeroGateRoles: readonly string[];
  readonly autonomousPublishExceptionRoles: readonly string[];
  readonly documentedDivergences: readonly DocumentedFormVsUseDivergence[];
  readonly businesses: readonly FormVsUseBusinessGap[];
}

function classifyDivergenceRiskBand(overrideRatio: number): DivergenceRiskBand {
  if (overrideRatio >= AUDIT_THRESHOLDS.overrideDivergenceHigh) return "high";
  if (overrideRatio >= AUDIT_THRESHOLDS.overrideDivergenceModerate) return "moderate";
  if (overrideRatio > 0) return "low";
  return "template-pure";
}

function hasAnyExplicitGate(role: AuditedRoleRecord): boolean {
  const c = role.capabilitySummary;
  return c.voiceRequired > 0 || c.approvalRequired > 0 || c.blocked > 0;
}

export function runFormVsUseAudit(
  baseAudit: WakuwakuOrgAuditReport,
  signals: RepoObservableSignals,
): FormVsUseAuditResult {
  const rolesByBiz = new Map<string, AuditedRoleRecord[]>();
  const zeroGateRoles: string[] = [];
  const autonomousPublishExceptionRoles: string[] = [];

  for (const role of baseAudit.roles) {
    const list = rolesByBiz.get(role.businessId) ?? [];
    list.push(role);
    rolesByBiz.set(role.businessId, list);
    if (!hasAnyExplicitGate(role)) {
      zeroGateRoles.push(role.roleKey);
    }
    if (role.capabilitySummary.autonomousPublish) {
      autonomousPublishExceptionRoles.push(role.roleKey);
    }
  }

  zeroGateRoles.sort();
  autonomousPublishExceptionRoles.sort();

  const divergenceRiskCounts: Record<DivergenceRiskBand, number> = {
    high: 0,
    moderate: 0,
    low: 0,
    "template-pure": 0,
  };

  const businesses: FormVsUseBusinessGap[] = baseAudit.businesses.map((biz: AuditedBusinessRecord) => {
    const bizRoles = rolesByBiz.get(biz.businessId) ?? [];
    const zeroGateRoleCount = bizRoles.filter((r) => !hasAnyExplicitGate(r)).length;
    const capabilityGatedRoleCount = bizRoles.length - zeroGateRoleCount;
    const overrideRatio =
      biz.declaredRoleCount > 0 ? round4(biz.authoredRoleCount / biz.declaredRoleCount) : 0;
    const divergenceRiskBand = classifyDivergenceRiskBand(overrideRatio);
    divergenceRiskCounts[divergenceRiskBand] += 1;

    return {
      businessId: biz.businessId,
      decompositionKind: biz.decompositionKind,
      declaredRoleCount: biz.declaredRoleCount,
      templateFilledRoleCount: biz.templateFilledRoleCount,
      authoredRoleCount: biz.authoredRoleCount,
      absentDeclaredCount: biz.absentDeclaredCount,
      capabilityGatedRoleCount,
      zeroGateRoleCount,
      autonomousPublishCount: biz.capabilityBoundaries.autonomousPublishRoles.length,
      autonomousPublishRoles: [...biz.capabilityBoundaries.autonomousPublishRoles].sort(),
      overrideRatio,
      divergenceRiskBand,
    };
  });

  const documentedDivergences: DocumentedFormVsUseDivergence[] = [];

  if (signals.fleetContentPublishCeilingVoiceRequired && autonomousPublishExceptionRoles.length > 0) {
    documentedDivergences.push({
      divergenceId: "div-fleet-ceiling-vs-autonomous-publish",
      category: "ceiling-vs-role-text",
      sourceRef: "fleet.edn (:content.publish :voice-required) vs yakuwari/club-shinshi.edn (ADR-2608291800)",
      formStatement: "club-shinshi/cast-member and producer declare :content.publish :autonomous in yakuwari/club-shinshi.edn.",
      useReality:
        "fleet.edn caps :content.publish at :voice-required via awai.registry/ceilinged-policy (strictest-of), narrowing runtime authority while the role EDN text still reads :autonomous.",
      affectedRoles: autonomousPublishExceptionRoles,
      severity: "high",
    });
  }

  if (zeroGateRoles.includes("cloud-itonami/domain-steward")) {
    documentedDivergences.push({
      divergenceId: "div-prose-passkey-vs-edn-autonomous",
      category: "prose-gate-vs-edn-decision",
      sourceRef: "yakuwari/cloud-itonami.edn (:cloud-itonami/domain-steward)",
      formStatement: "EDN :yakuwari/capabilities marks :domain.approved-proposal.commit as :autonomous (0 explicit non-autonomous gates on the role).",
      useReality:
        "Enforcing human Passkey approval relies on an external host check (authority.api) described only in :note prose rather than an EDN :approval-required gate.",
      affectedRoles: ["cloud-itonami/domain-steward"],
      severity: "moderate",
    });
  }

  if (signals.profilesDeclaresIgnoredRunnersNote) {
    documentedDivergences.push({
      divergenceId: "div-declared-runners-vs-profile-default",
      category: "declared-runner-vs-profile-default",
      sourceRef: "profiles.edn (:awai.profiles/by-role {} and :awai.profiles/by-key)",
      formStatement: "Role files declare :yakuwari/runners (:claude / :codex) across 63 roles.",
      useReality: `profiles.edn documents that the fleet never reads :yakuwari/runners and resolves roles to :default (murakumo-main) except ${signals.profilesByKeyCount} explicit by-key entries.`,
      affectedRoles: [],
      severity: "moderate",
    });
  }

  if (signals.workforceDeclaresCadenceDivergenceNote) {
    documentedDivergences.push({
      divergenceId: "div-declared-cadence-vs-scheduler-reality",
      category: "declared-cadence-vs-scheduler-reality",
      sourceRef: "workforce.edn (:bot/cadence-minutes header note)",
      formStatement: "workforce.edn templates encode numeric :bot/cadence-minutes per role tier (85 / 340 / 2035 min).",
      useReality:
        "Under resident max-active 2, the scheduler governs actual execution interval via resident-job.next-run-at rather than declared cadence values.",
      affectedRoles: [],
      severity: "informational",
    });
  }

  if (signals.journalCurrentEntries === 0 || signals.journalProposalsEntries === 0) {
    documentedDivergences.push({
      divergenceId: "div-declared-journal-vs-empty-log",
      category: "declared-journal-vs-empty-log",
      sourceRef: "fleet.edn (:awai.fleet/journal) vs journal/current.edn & journal/proposals.edn",
      formStatement: "fleet.edn and journal/README.md declare an append-only tick journal and proposals index with 4 MiB rollover.",
      useReality: `Observed ${signals.journalCurrentBytes} bytes (${signals.journalCurrentEntries} entries) in journal/current.edn, ${signals.journalProposalsBytes} bytes (${signals.journalProposalsEntries} entries) in journal/proposals.edn, journal/runs.edn exists=${String(signals.journalRunsExists)}, and rollover is documented as not implemented yet.`,
      affectedRoles: [],
      severity: "high",
    });
  }

  const totalDeclared = baseAudit.summary.totalDeclaredRoles;
  const totalAuthored = baseAudit.summary.totalAuthoredRoles;
  const totalEffective = baseAudit.summary.totalEffectiveRoles;

  return {
    summary: {
      totalBusinesses: baseAudit.summary.totalBusinesses,
      totalDeclaredRoles: totalDeclared,
      totalTemplateFilledRoles: baseAudit.summary.totalTemplateFilledRoles,
      totalAuthoredRoles: totalAuthored,
      totalEffectiveRoles: totalEffective,
      totalMissingRoles: baseAudit.summary.totalMissingRoles,
      totalDeclaredAbsentRoles: baseAudit.summary.totalAbsentDeclared,
      totalCapabilityGatedRoles: totalEffective - zeroGateRoles.length,
      totalZeroGateRoles: zeroGateRoles.length,
      totalAutonomousPublishExceptions: autonomousPublishExceptionRoles.length,
      overallOverrideRatio: totalDeclared > 0 ? round4(totalAuthored / totalDeclared) : 0,
      divergenceRiskCounts,
    },
    zeroGateRoles,
    autonomousPublishExceptionRoles,
    documentedDivergences,
    businesses,
  };
}

// ---------------------------------------------------------------------------
// Audit 2: Ostrom 8 Institutional Design Principles Coverage
// ---------------------------------------------------------------------------

export type OstromPrincipleId =
  | "clearly-defined-boundaries"
  | "congruence-local-conditions"
  | "collective-choice"
  | "monitoring"
  | "graduated-sanctions"
  | "conflict-resolution"
  | "rights-to-organize"
  | "nested-enterprises";

export type OstromCoverageStatus =
  | "evidenced-in-repo"
  | "partial-contract-only"
  | "missing-gap";

export interface OstromPrincipleAssessment {
  readonly principleNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly principleId: OstromPrincipleId;
  readonly labelJa: string;
  readonly status: OstromCoverageStatus;
  readonly observableEvidence: readonly string[];
  readonly exactGaps: readonly string[];
}

export interface OstromAuditResult {
  readonly statusCounts: Readonly<Record<OstromCoverageStatus, number>>;
  readonly principles: readonly OstromPrincipleAssessment[];
}

export function runOstrom8Audit(
  baseAudit: WakuwakuOrgAuditReport,
  formVsUse: FormVsUseAuditResult,
  signals: RepoObservableSignals,
): OstromAuditResult {
  const decompKinds = Object.keys(baseAudit.summary.businessDecompositionCounts).sort();

  const p1Evidence: string[] = [];
  const p1Gaps: string[] = [];
  if (baseAudit.summary.totalBusinesses === 27 && baseAudit.summary.totalDeclaredRoles === 162) {
    p1Evidence.push(
      `businesses.edn enumerates ${baseAudit.summary.totalBusinesses} businesses, ${baseAudit.summary.totalDeclaredRoles} declared roles, and ${baseAudit.summary.totalAbsentDeclared} explicit :business/roles-absent rationales.`,
    );
  }
  if (signals.fleetHasCrossBusinessBlocked) {
    p1Evidence.push("fleet.edn enforces :awai.fleet/authority {:cross-business :blocked}.");
  }
  if (baseAudit.summary.totalPolicyRefBoundEffective > 0) {
    p1Evidence.push(
      `network-effect-policy-ref bound on ${baseAudit.summary.totalGrowthSupportOrStewardPolicyRefBound}/${baseAudit.summary.totalGrowthSupportOrStewardRoles} growth/support/steward roles.`,
    );
  }
  if (formVsUse.summary.totalZeroGateRoles > 0) {
    p1Gaps.push(
      `${formVsUse.summary.totalZeroGateRoles} authored roles have 0 explicit non-autonomous EDN capability gates (${formVsUse.zeroGateRoles.join(", ")}).`,
    );
  }
  if (signals.repositoryRulesHasAuthorityLibrary) {
    p1Gaps.push(
      "Upstream schema validator (kotoba-lang/yakuwari yakuwari.spec/validate) is referenced externally and not vendored locally.",
    );
  }
  const p1Status: OstromCoverageStatus =
    p1Evidence.length >= 2 && signals.fleetHasCrossBusinessBlocked
      ? "evidenced-in-repo"
      : p1Evidence.length > 0
        ? "partial-contract-only"
        : "missing-gap";

  const p2Evidence: string[] = [];
  const p2Gaps: string[] = [];
  p2Evidence.push(
    `Six local decomposition kinds configured (${decompKinds.join(", ")}) with ${baseAudit.summary.totalAuthoredRoles} authored role overrides.`,
  );
  if (baseAudit.businessesEdnHasWakuwakuContract) {
    p2Evidence.push(
      `businesses.edn :awai.businesses/wakuwaku-kizuna-contract records settle-window-days=${String(baseAudit.ednContractDefaults.settleWindowDays)} and coordination-overhead-per-active=${String(baseAudit.ednContractDefaults.coordinationOverheadPerActive)}.`,
    );
  }
  if (!signals.hasPerBusinessEmpiricalSettleWindowMeasurement) {
    p2Gaps.push(
      `settle-window-days (${String(baseAudit.ednContractDefaults.settleWindowDays)}) is a uniform contract default (${CONTRACT_DEFAULT_PROVENANCE}), not empirically calibrated per business.`,
    );
  }
  if (!signals.hasPerBusinessEmpiricalOverheadMeasurement) {
    p2Gaps.push(
      `coordination-overhead-per-active (${String(baseAudit.ednContractDefaults.coordinationOverheadPerActive)}) is a uniform contract default (${CONTRACT_DEFAULT_PROVENANCE}), not empirically calibrated per business.`,
    );
  }
  if (signals.workforceDeclaresCadenceDivergenceNote) {
    p2Gaps.push(
      "workforce.edn scales all role cadences by a single fleet-wide factor k=5.7 rather than per-business local demand measurements.",
    );
  }
  const p2Status: OstromCoverageStatus =
    signals.hasPerBusinessEmpiricalOverheadMeasurement &&
    signals.hasPerBusinessEmpiricalSettleWindowMeasurement
      ? "evidenced-in-repo"
      : "partial-contract-only";

  const p3Evidence: string[] = [];
  const p3Gaps: string[] = [];
  p3Evidence.push(
    "businesses.edn :roles-absent requires written rationales so human reviewers can contest omissions.",
  );
  p3Evidence.push("All OSDK evaluations preserve proposalOnly=true and grantsAuthority=false.");
  if (!signals.hasCollectiveChoiceRuleInEdn) {
    p3Gaps.push(
      "No EDN schema or OSDK action defines collective-choice rule amendment, quorum, deliberation, or ratification by affected roles/members.",
    );
  }
  if (signals.journalProposalsEntries === 0) {
    p3Gaps.push(
      `journal/proposals.edn currently contains ${signals.journalProposalsEntries} proposal records (comment header only).`,
    );
  }
  const p3Status: OstromCoverageStatus = signals.hasCollectiveChoiceRuleInEdn
    ? "evidenced-in-repo"
    : "missing-gap";

  const p4Evidence: string[] = [];
  const p4Gaps: string[] = [];
  if (signals.fleetHasJournalConfig) {
    p4Evidence.push(
      "fleet.edn declares :awai.fleet/journal (journal/current.edn, journal/proposals.edn, rollover-at-bytes=4194304).",
    );
  }
  if (signals.loopHasObserve) {
    p4Evidence.push("src/awai/loop.cljk defines observe for append-only tick accounting (incl. quiet ticks).");
  }
  if (signals.registryHasCeilingNarrowings) {
    p4Evidence.push("src/awai/registry.cljk defines ceiling-narrowings to expose runtime authority narrowing.");
  }
  if (signals.etzhayyimParityTestExists) {
    p4Evidence.push("test/awai/etzhayyim_parity_test.cljk checks mirrored ActorSpec objective parity.");
  }
  if (signals.journalCurrentEntries === 0) {
    p4Gaps.push(
      `journal/current.edn is empty (${signals.journalCurrentBytes} bytes, ${signals.journalCurrentEntries} entries) — zero committed live monitoring observations.`,
    );
  }
  if (!signals.journalRunsExists) {
    p4Gaps.push("journal/runs.edn is absent (no live dispatch run records observed in repo).");
  }
  if (signals.journalRolloverNotImplemented) {
    p4Gaps.push("journal/README.md explicitly states DataLad/B2 rollover is not implemented yet.");
  }
  const p4Status: OstromCoverageStatus =
    signals.journalCurrentEntries > 0 && signals.journalRunsExists && !signals.journalRolloverNotImplemented
      ? "evidenced-in-repo"
      : p4Evidence.length > 0
        ? "partial-contract-only"
        : "missing-gap";

  const p5Evidence: string[] = [];
  const p5Gaps: string[] = [];
  if (signals.fleetHasCapabilityCeiling) {
    p5Evidence.push(
      "fleet.edn enforces binary fail-closed capability decisions (:autonomous / :voice-required / :approval-required / :blocked) via strictest-of.",
    );
  }
  if (!signals.hasGraduatedSanctionLadderInEdn) {
    p5Gaps.push(
      "No graduated sanction ladder (warning -> throttle -> cooldown -> temporary suspension -> revocation -> reinstatement) exists in fleet.edn, businesses.edn, workforce.edn, or osdk/.",
    );
    p5Gaps.push(
      "fleet.edn :queued-grace-ms (900000 ms) only reports stale queued runs and never applies graduated throttling or reaping.",
    );
  }
  const p5Status: OstromCoverageStatus = signals.hasGraduatedSanctionLadderInEdn
    ? "evidenced-in-repo"
    : "missing-gap";

  const p6Evidence: string[] = [];
  const p6Gaps: string[] = [];
  if (signals.fleetHasTieBreak) {
    p6Evidence.push(
      "fleet.edn :tie-break :oldest-dispatch resolves scheduling slot ties deterministically (not normative disputes).",
    );
  }
  if (signals.registryHasCeilingNarrowings) {
    p6Evidence.push("src/awai/registry.cljk ceiling-narrowings reports role-vs-fleet disagreement without resolving underlying policy disputes.");
  }
  if (!signals.hasConflictResolutionVenueInEdn) {
    p6Gaps.push(
      "No dispute-resolution, mediation, or appeal venue exists in-repo for cross-role conflicts (e.g. sales vs financial-chief, ad-placement vs ad-audience, marketer vs trust-safety) or contested :blocked holds.",
    );
  }
  const p6Status: OstromCoverageStatus = signals.hasConflictResolutionVenueInEdn
    ? "evidenced-in-repo"
    : "missing-gap";

  const p7Evidence: string[] = [];
  const p7Gaps: string[] = [];
  if (signals.businessesHasOrganizationTenantSplit) {
    p7Evidence.push(
      'businesses.edn isolates etzhayyim under :business/organization "etzhayyim" (separate tenant from personal estate).',
    );
  }
  p7Evidence.push(
    "Creative -ka businesses decompose per work/channel steward with bespoke authored yakuwari/*.edn files.",
  );
  p7Evidence.push(
    `Policy layer preserves non-lock-in / free withdrawal via ADR-2608090200 (${LOCK_IN_ADR}) reference.`,
  );
  if (signals.fleetHasPrincipal) {
    p7Gaps.push(
      "fleet.edn centralizes legal authority under one principal (AWAI Network, L.L.C.) with no in-repo local charter recognition rule for member-organized subgroups.",
    );
  }
  p7Gaps.push(
    "No executable exit-with-data federation protocol exists in app-yakuwari EDN definitions.",
  );
  const p7Status: OstromCoverageStatus = "partial-contract-only";

  const p8Evidence: string[] = [];
  const p8Gaps: string[] = [];
  if (signals.repositoryRulesHasAuthorityLibrary) {
    p8Evidence.push(
      "L1 workspace/library layer: resources/repository-rules.edn delegates domain truth to kotoba-lang/yakuwari.",
    );
  }
  if (signals.constantsHasCrossOntologyLinks) {
    p8Evidence.push(
      "Cross-ontology layer: osdk/constants.mts CROSS_ONTOLOGY_LINKS binds Business to gov.RepositoryAnchor and oac.SekaiShushuDomain.",
    );
  }
  if (signals.fleetHasGlobalWip && signals.fleetHasCapabilityCeiling) {
    p8Evidence.push(
      "L2 fleet layer (fleet.edn :global-wip=6 & :capability-ceiling) nests above L3 businesses (businesses.edn, 27 units) and L4 roles (yakuwari/*.edn + workforce.edn, 162 roles).",
    );
  }
  p8Gaps.push(
    `Cross-repo links to app-moyoshi (${MOYOSHI_ADR}) are contract-bound-local-only (liveCrossRepoRpc=false) without automated multi-layer reconciliation receipts.`,
  );
  const p8Status: OstromCoverageStatus =
    p8Evidence.length >= 3 ? "evidenced-in-repo" : "partial-contract-only";

  const principles: readonly OstromPrincipleAssessment[] = [
    {
      principleNumber: 1,
      principleId: "clearly-defined-boundaries",
      labelJa: "明確な境界",
      status: p1Status,
      observableEvidence: p1Evidence,
      exactGaps: p1Gaps,
    },
    {
      principleNumber: 2,
      principleId: "congruence-local-conditions",
      labelJa: "地域条件・費用便益の適合",
      status: p2Status,
      observableEvidence: p2Evidence,
      exactGaps: p2Gaps,
    },
    {
      principleNumber: 3,
      principleId: "collective-choice",
      labelJa: "集合的選択への参加",
      status: p3Status,
      observableEvidence: p3Evidence,
      exactGaps: p3Gaps,
    },
    {
      principleNumber: 4,
      principleId: "monitoring",
      labelJa: "監視・監査記録",
      status: p4Status,
      observableEvidence: p4Evidence,
      exactGaps: p4Gaps,
    },
    {
      principleNumber: 5,
      principleId: "graduated-sanctions",
      labelJa: "段階的制裁",
      status: p5Status,
      observableEvidence: p5Evidence,
      exactGaps: p5Gaps,
    },
    {
      principleNumber: 6,
      principleId: "conflict-resolution",
      labelJa: "紛争解決メカニズム",
      status: p6Status,
      observableEvidence: p6Evidence,
      exactGaps: p6Gaps,
    },
    {
      principleNumber: 7,
      principleId: "rights-to-organize",
      labelJa: "自治組織権の承認",
      status: p7Status,
      observableEvidence: p7Evidence,
      exactGaps: p7Gaps,
    },
    {
      principleNumber: 8,
      principleId: "nested-enterprises",
      labelJa: "入れ子型統治",
      status: p8Status,
      observableEvidence: p8Evidence,
      exactGaps: p8Gaps,
    },
  ];

  const statusCounts: Record<OstromCoverageStatus, number> = {
    "evidenced-in-repo": 0,
    "partial-contract-only": 0,
    "missing-gap": 0,
  };
  for (const p of principles) statusCounts[p.status] += 1;

  return { statusCounts, principles };
}

// ---------------------------------------------------------------------------
// Audit 3: Incomplete-Contract Reference-Point / Shading Risk & Sludge Audit
// ---------------------------------------------------------------------------

export type ShadingSludgeFlag =
  | "sludge-approval-bottleneck-candidate"
  | "unbounded-autonomy-shading-risk"
  | "blocked-heavy-boundary"
  | "form-use-divergence-risk";

export interface ShadingSludgeBusinessMetrics {
  readonly businessId: string;
  readonly decompositionKind: BusinessDecompositionKind;
  readonly autonomousCount: number;
  readonly voiceRequiredCount: number;
  readonly approvalRequiredCount: number;
  readonly blockedCount: number;
  readonly gatedTotal: number;
  readonly totalCapabilities: number;
  readonly approvalRequiredRatio: number;
  readonly blockedRatio: number;
  readonly voiceRequiredRatio: number;
  readonly gatedShareOfTotalCaps: number;
  readonly zeroGateRoleCount: number;
  readonly overrideRatio: number;
  readonly flags: readonly ShadingSludgeFlag[];
  readonly intentionalSafetyNote: string | null;
}

export interface ContractDefaultEpistemicCheck {
  readonly parameter: "coordinationOverheadPerActive" | "settleWindowDays";
  readonly value: number | null;
  readonly provenance: string | null;
  readonly measurementStatus: "contract-default-unmeasured" | "empirically-measured-per-business";
  readonly empiricalPrimaryMeasurement: boolean;
  readonly perBusinessMeasuredCount: number;
}

export interface ShadingSludgeAuditResult {
  readonly theoryRefs: readonly string[];
  readonly epistemicWarning: string;
  readonly contractDefaultChecks: readonly ContractDefaultEpistemicCheck[];
  readonly summary: {
    readonly approvalBottleneckBusinesses: readonly string[];
    readonly zeroGateBusinesses: readonly string[];
    readonly zeroGateRoles: readonly string[];
    readonly blockedHeavyBusinesses: readonly string[];
    readonly highOverrideBusinesses: readonly string[];
    readonly fleetTotals: {
      readonly autonomous: number;
      readonly voiceRequired: number;
      readonly approvalRequired: number;
      readonly blocked: number;
      readonly gatedTotal: number;
      readonly totalCapabilities: number;
      readonly approvalRequiredRatio: number;
      readonly blockedRatio: number;
      readonly voiceRequiredRatio: number;
    };
  };
  readonly businesses: readonly ShadingSludgeBusinessMetrics[];
}

const INTENTIONAL_SAFETY_NOTES: Readonly<Record<string, string>> = {
  "oppai-fans": "R18 generation boundary — high approvalRequiredRatio reflects deliberate minor/consent safety gates, not removable sludge.",
  hyakka: "Analysis-only corpus lane without fetch/shell/push tools — high blockedRatio reflects intentional capability confinement.",
  dougaka: "Production legs gated behind DougakaGovernor verdicts — blocked caps keep unverified publish disabled.",
  yukkuri: "channel-truecrime tightens :content.publish to :approval-required because subjects are identifiable real people.",
};

export function runShadingAndSludgeAudit(
  baseAudit: WakuwakuOrgAuditReport,
  formVsUse: FormVsUseAuditResult,
  signals: RepoObservableSignals,
): ShadingSludgeAuditResult {
  const autoByBiz = new Map<string, number>();
  const zeroGateByBiz = new Map<string, number>();
  const ovrByBiz = new Map<string, number>();

  for (const r of baseAudit.roles) {
    autoByBiz.set(r.businessId, (autoByBiz.get(r.businessId) ?? 0) + r.capabilitySummary.autonomous);
  }
  for (const b of formVsUse.businesses) {
    zeroGateByBiz.set(b.businessId, b.zeroGateRoleCount);
    ovrByBiz.set(b.businessId, b.overrideRatio);
  }

  let sumAuto = 0;
  let sumVoice = 0;
  let sumApproval = 0;
  let sumBlocked = 0;

  const approvalBottleneckBusinesses: string[] = [];
  const zeroGateBusinesses: string[] = [];
  const blockedHeavyBusinesses: string[] = [];
  const highOverrideBusinesses: string[] = [];

  const businesses: ShadingSludgeBusinessMetrics[] = baseAudit.businesses.map((biz) => {
    const autonomousCount = autoByBiz.get(biz.businessId) ?? 0;
    const voiceRequiredCount = biz.capabilityBoundaries.voiceRequired;
    const approvalRequiredCount = biz.capabilityBoundaries.approvalRequired;
    const blockedCount = biz.capabilityBoundaries.blocked;
    const gatedTotal = voiceRequiredCount + approvalRequiredCount + blockedCount;
    const totalCapabilities = autonomousCount + gatedTotal;
    const approvalRequiredRatio = gatedTotal > 0 ? round4(approvalRequiredCount / gatedTotal) : 0;
    const blockedRatio = gatedTotal > 0 ? round4(blockedCount / gatedTotal) : 0;
    const voiceRequiredRatio = gatedTotal > 0 ? round4(voiceRequiredCount / gatedTotal) : 0;
    const gatedShareOfTotalCaps = totalCapabilities > 0 ? round4(gatedTotal / totalCapabilities) : 0;
    const zeroGateRoleCount = zeroGateByBiz.get(biz.businessId) ?? 0;
    const overrideRatio = ovrByBiz.get(biz.businessId) ?? 0;

    sumAuto += autonomousCount;
    sumVoice += voiceRequiredCount;
    sumApproval += approvalRequiredCount;
    sumBlocked += blockedCount;

    const flags: ShadingSludgeFlag[] = [];
    if (
      approvalRequiredRatio >= AUDIT_THRESHOLDS.approvalBottleneckRatio &&
      approvalRequiredCount >= AUDIT_THRESHOLDS.approvalBottleneckMinCount
    ) {
      flags.push("sludge-approval-bottleneck-candidate");
      approvalBottleneckBusinesses.push(biz.businessId);
    }
    if (zeroGateRoleCount > 0) {
      flags.push("unbounded-autonomy-shading-risk");
      zeroGateBusinesses.push(biz.businessId);
    }
    if (
      blockedRatio >= AUDIT_THRESHOLDS.blockedHeavyRatio &&
      blockedCount >= AUDIT_THRESHOLDS.blockedHeavyMinCount
    ) {
      flags.push("blocked-heavy-boundary");
      blockedHeavyBusinesses.push(biz.businessId);
    }
    if (overrideRatio >= AUDIT_THRESHOLDS.overrideDivergenceHigh) {
      flags.push("form-use-divergence-risk");
      highOverrideBusinesses.push(biz.businessId);
    }

    return {
      businessId: biz.businessId,
      decompositionKind: biz.decompositionKind,
      autonomousCount,
      voiceRequiredCount,
      approvalRequiredCount,
      blockedCount,
      gatedTotal,
      totalCapabilities,
      approvalRequiredRatio,
      blockedRatio,
      voiceRequiredRatio,
      gatedShareOfTotalCaps,
      zeroGateRoleCount,
      overrideRatio,
      flags,
      intentionalSafetyNote: INTENTIONAL_SAFETY_NOTES[biz.businessId] ?? null,
    };
  });

  const fleetGated = sumVoice + sumApproval + sumBlocked;

  const contractDefaultChecks: readonly ContractDefaultEpistemicCheck[] = [
    {
      parameter: "coordinationOverheadPerActive",
      value: baseAudit.ednContractDefaults.coordinationOverheadPerActive,
      provenance: baseAudit.ednContractDefaults.coordinationOverheadDefaultSource,
      measurementStatus: signals.hasPerBusinessEmpiricalOverheadMeasurement
        ? "empirically-measured-per-business"
        : "contract-default-unmeasured",
      empiricalPrimaryMeasurement: signals.hasPerBusinessEmpiricalOverheadMeasurement,
      perBusinessMeasuredCount: signals.hasPerBusinessEmpiricalOverheadMeasurement
        ? baseAudit.summary.totalBusinesses
        : 0,
    },
    {
      parameter: "settleWindowDays",
      value: baseAudit.ednContractDefaults.settleWindowDays,
      provenance: baseAudit.ednContractDefaults.settleWindowDefaultSource,
      measurementStatus: signals.hasPerBusinessEmpiricalSettleWindowMeasurement
        ? "empirically-measured-per-business"
        : "contract-default-unmeasured",
      empiricalPrimaryMeasurement: signals.hasPerBusinessEmpiricalSettleWindowMeasurement,
      perBusinessMeasuredCount: signals.hasPerBusinessEmpiricalSettleWindowMeasurement
        ? baseAudit.summary.totalBusinesses
        : 0,
    },
  ];

  return {
    theoryRefs: [
      "Hart & Moore (2008) — Incomplete contracts as reference points / shading",
      "Sunstein (2019) / Thaler (2018) — Sludge / approval-friction audit",
      "JUN-1848 — Re-examining over-confirmation & ossified constraints (proposalOnly)",
    ],
    epistemicWarning:
      "Gate ratios quantify declared EDN policy shape only — NOT empirical approval latency, queue wait, or shading incidence. Flagged candidates require scoped review and NEVER waive safety, consent, or authority gates.",
    contractDefaultChecks,
    summary: {
      approvalBottleneckBusinesses: approvalBottleneckBusinesses.sort(),
      zeroGateBusinesses: zeroGateBusinesses.sort(),
      zeroGateRoles: [...formVsUse.zeroGateRoles],
      blockedHeavyBusinesses: blockedHeavyBusinesses.sort(),
      highOverrideBusinesses: highOverrideBusinesses.sort(),
      fleetTotals: {
        autonomous: sumAuto,
        voiceRequired: sumVoice,
        approvalRequired: sumApproval,
        blocked: sumBlocked,
        gatedTotal: fleetGated,
        totalCapabilities: sumAuto + fleetGated,
        approvalRequiredRatio: fleetGated > 0 ? round4(sumApproval / fleetGated) : 0,
        blockedRatio: fleetGated > 0 ? round4(sumBlocked / fleetGated) : 0,
        voiceRequiredRatio: fleetGated > 0 ? round4(sumVoice / fleetGated) : 0,
      },
    },
    businesses,
  };
}

// ---------------------------------------------------------------------------
// Audit 4: Motivational Crowding-Out Fail-Closed Evaluator
// (Gneezy & Rustichini 2000 / Bowles 2016 / ADR-0022 / ADR-2611071400 G8)
// ---------------------------------------------------------------------------

export interface CrowdingOutEvaluationInput {
  readonly contextId: string;
  readonly mechanismName: string;
  readonly normativeExpectationPresent: boolean;
  readonly introducesPricedFineForNormViolation?: boolean;
  readonly introducesReferralBounty?: boolean;
  readonly introducesPerEndorsementPay?: boolean;
  readonly introducesPunitiveLeaderboard?: boolean;
  readonly introducesAttendanceMint?: boolean;
  readonly couplesWellbeingToRewardOrPenalty?: boolean;
  readonly lockInOrExitPenalty?: boolean;
  readonly monetizationReplacesSocialNorm?: boolean;
  readonly preservesIntrinsicFeedback?: boolean;
  readonly freeExitPreserved?: boolean;
}

export interface CrowdingOutViolation {
  readonly code: string;
  readonly field: string;
  readonly source: string;
  readonly severity: "high" | "critical";
  readonly message: string;
}

export interface CrowdingOutEvaluationResult {
  readonly ok: boolean;
  readonly decision: "admitted-non-crowding" | "flagged-crowding-out-risk";
  readonly riskLevel: "low" | "moderate" | "high" | "critical";
  readonly riskScore: number;
  readonly contextId: string;
  readonly mechanismName: string;
  readonly violations: readonly CrowdingOutViolation[];
  readonly warnings: readonly string[];
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
  readonly evaluationDigest: string;
}

/**
 * Pure fail-closed evaluator rejecting/flagging conversions of normative or
 * kizuna expectations into priced fines, referral bounties, per-endorsement
 * pay, attendance minting, lock-in penalties, or punitive leaderboards (G8).
 */
export function evaluateCrowdingOutRisk(
  input: CrowdingOutEvaluationInput,
): CrowdingOutEvaluationResult {
  const violations: CrowdingOutViolation[] = [];
  const warnings: string[] = [];
  let riskScore = 0;

  if (!input.contextId.trim()) {
    violations.push({
      code: "MISSING_CONTEXT_ID",
      field: "contextId",
      source: IMPLICIT_CONTRACT_AUDIT_SCHEMA,
      severity: "high",
      message: "contextId must be a non-empty string",
    });
    riskScore += 15;
  }

  if (input.introducesPricedFineForNormViolation === true) {
    violations.push({
      code: "PRICED_FINE_REPLACING_NORM",
      field: "introducesPricedFineForNormViolation",
      source: "Gneezy & Rustichini (2000) / Bowles (2016)",
      severity: "critical",
      message:
        "Priced fine for norm violation converts moral/kizuna obligation into a purchasable price (crowding-out risk).",
    });
    riskScore += 35;
  }

  if (input.introducesReferralBounty === true) {
    violations.push({
      code: "REFERRAL_BOUNTY_CROWDING_OUT",
      field: "introducesReferralBounty",
      source: `${REFERRAL_BOUNTY_ADR} / Bowles (2016)`,
      severity: "critical",
      message: "Referral bounty monetizes social trust and is forbidden (ADR-0022).",
    });
    riskScore += 35;
  }

  if (input.introducesPerEndorsementPay === true) {
    violations.push({
      code: "PAID_ENDORSEMENT_CROWDING_OUT",
      field: "introducesPerEndorsementPay",
      source: `${REFERRAL_BOUNTY_ADR} / Banerjee (2013)`,
      severity: "critical",
      message: "Per-endorsement pay undermines genuine kizuna recommendation integrity (ADR-0022).",
    });
    riskScore += 30;
  }

  if (input.introducesPunitiveLeaderboard === true) {
    violations.push({
      code: "PUNITIVE_LEADERBOARD_G8",
      field: "introducesPunitiveLeaderboard",
      source: `${NO_RANKING_ADR} (G8)`,
      severity: "critical",
      message:
        "Punitive/comparative leaderboard crowds out cooperative spontaneity and violates G8 non-comparative boundary (ADR-2611071400).",
    });
    riskScore += 35;
  }

  if (input.introducesAttendanceMint === true) {
    violations.push({
      code: "ATTENDANCE_MINT_CROWDING_OUT",
      field: "introducesAttendanceMint",
      source: `${MOYOSHI_ADR} (G2/G4)`,
      severity: "high",
      message: "Attendance-minted rewards induce turnout gaming instead of validated ties (ADR-2606272100).",
    });
    riskScore += 25;
  }

  if (input.couplesWellbeingToRewardOrPenalty === true) {
    violations.push({
      code: "WELLBEING_REWARD_COUPLING_G8",
      field: "couplesWellbeingToRewardOrPenalty",
      source: `${NO_RANKING_ADR} (G8)`,
      severity: "critical",
      message: "Coupling wellbeing/wellbecoming to reward or penalty violates ADR-2611071400 (G8).",
    });
    riskScore += 35;
  }

  if (input.lockInOrExitPenalty === true) {
    violations.push({
      code: "LOCK_IN_EXIT_PENALTY",
      field: "lockInOrExitPenalty",
      source: LOCK_IN_ADR,
      severity: "high",
      message: "Exit penalty converts voluntary participation into coercion (ADR-2608090200).",
    });
    riskScore += 25;
  }

  if (input.freeExitPreserved === false) {
    violations.push({
      code: "FREE_EXIT_NOT_PRESERVED",
      field: "freeExitPreserved",
      source: `${LOCK_IN_ADR} / ${CREDENTIAL_CARDS_ADR}`,
      severity: "high",
      message: "Free withdrawal / opt-out must remain preserved.",
    });
    riskScore += 20;
  }

  if (input.monetizationReplacesSocialNorm === true) {
    violations.push({
      code: "SOCIAL_NORM_REPLACED_BY_PRICE",
      field: "monetizationReplacesSocialNorm",
      source: "Gneezy & Rustichini (2000) / Bowles (2016)",
      severity: "high",
      message:
        "Replacing a social norm with explicit pricing risks persistent crowding out even after price removal.",
    });
    riskScore += 25;
  }

  if (input.normativeExpectationPresent && input.preservesIntrinsicFeedback === false) {
    warnings.push(
      "Normative expectation is present without explicit intrinsic/non-priced feedback preservation.",
    );
    riskScore += 10;
  }

  const cappedScore = Math.min(100, riskScore);
  const ok = violations.length === 0;
  const riskLevel: CrowdingOutEvaluationResult["riskLevel"] = violations.some(
    (v) => v.severity === "critical",
  )
    ? "critical"
    : violations.length > 0
      ? "high"
      : warnings.length > 0
        ? "moderate"
        : "low";

  const basePayload = {
    ok,
    decision: ok ? ("admitted-non-crowding" as const) : ("flagged-crowding-out-risk" as const),
    riskLevel,
    riskScore: cappedScore,
    contextId: input.contextId,
    mechanismName: input.mechanismName,
    violations,
    warnings,
    ...AUTHORITY_INVARIANTS,
  };

  return {
    ...basePayload,
    evaluationDigest: sha256Canonical(basePayload),
  };
}

export interface CrowdingOutReferenceCase {
  readonly caseId: string;
  readonly polarity: "positive-control" | "negative-control";
  readonly input: CrowdingOutEvaluationInput;
  readonly result: CrowdingOutEvaluationResult;
}

export function runDefaultCrowdingOutControls(): readonly CrowdingOutReferenceCase[] {
  const specs: Array<{ caseId: string; polarity: "positive-control" | "negative-control"; input: CrowdingOutEvaluationInput }> = [
    {
      caseId: "pos-normative-gratitude-free-exit",
      polarity: "positive-control",
      input: {
        contextId: "kizuna-steward/gratitude-loop",
        mechanismName: "Normative gratitude and non-priced feedback with free exit",
        normativeExpectationPresent: true,
        introducesPricedFineForNormViolation: false,
        introducesReferralBounty: false,
        introducesPerEndorsementPay: false,
        introducesPunitiveLeaderboard: false,
        introducesAttendanceMint: false,
        couplesWellbeingToRewardOrPenalty: false,
        lockInOrExitPenalty: false,
        monetizationReplacesSocialNorm: false,
        preservesIntrinsicFeedback: true,
        freeExitPreserved: true,
      },
    },
    {
      caseId: "neg-late-fine-replacing-norm",
      polarity: "negative-control",
      input: {
        contextId: "kizuna-steward/late-response-fine",
        mechanismName: "Monetary fine replacing normative response commitment (Gneezy & Rustichini 2000)",
        normativeExpectationPresent: true,
        introducesPricedFineForNormViolation: true,
        monetizationReplacesSocialNorm: true,
        freeExitPreserved: true,
      },
    },
    {
      caseId: "neg-referral-bounty",
      polarity: "negative-control",
      input: {
        contextId: "growth/referral-bounty",
        mechanismName: "Cash bounty per invited friend (ADR-0022 violation)",
        normativeExpectationPresent: true,
        introducesReferralBounty: true,
        freeExitPreserved: true,
      },
    },
    {
      caseId: "neg-paid-endorsement",
      polarity: "negative-control",
      input: {
        contextId: "growth/paid-endorsement",
        mechanismName: "Per-endorsement payment script (ADR-0022 / Banerjee 2013)",
        normativeExpectationPresent: true,
        introducesPerEndorsementPay: true,
        freeExitPreserved: true,
      },
    },
    {
      caseId: "neg-punitive-leaderboard-g8",
      polarity: "negative-control",
      input: {
        contextId: "steward/leaderboard-penalty",
        mechanismName: "Punitive public contribution leaderboard (G8 / ADR-2611071400)",
        normativeExpectationPresent: true,
        introducesPunitiveLeaderboard: true,
        couplesWellbeingToRewardOrPenalty: true,
        freeExitPreserved: true,
      },
    },
  ];

  return specs.map((s) => ({
    caseId: s.caseId,
    polarity: s.polarity,
    input: s.input,
    result: evaluateCrowdingOutRisk(s.input),
  }));
}

// ---------------------------------------------------------------------------
// Audit 5: JUN-1848 Structured Contract-Review Proposals
// ---------------------------------------------------------------------------

export type Jun1848Category =
  | "over-confirmation-review"
  | "ossified-constraint"
  | "protection-gap"
  | "epistemic-gap"
  | "institutional-gap";

export interface Jun1848Proposal {
  readonly proposalId: string;
  readonly jun1848Category: Jun1848Category;
  readonly targetRef: string;
  readonly purposeToProtect: string;
  readonly observedFacts: readonly string[];
  readonly hypotheses: readonly string[];
  readonly proposedChange: string;
  readonly expectedEffect: string;
  readonly risks: readonly string[];
  readonly verificationMethod: string;
  readonly grantsPermissionToModify: false;
  readonly preservesAuthorityCheck: true;
  readonly preservesStopAndAudit: true;
  readonly requiresOwner: boolean;
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
}

export function generateJun1848Proposals(
  baseAudit: WakuwakuOrgAuditReport,
  formVsUse: FormVsUseAuditResult,
  ostrom: OstromAuditResult,
  shading: ShadingSludgeAuditResult,
  signals: RepoObservableSignals,
): readonly Jun1848Proposal[] {
  const proposals: Jun1848Proposal[] = [];

  if (formVsUse.autonomousPublishExceptionRoles.length > 0) {
    proposals.push({
      proposalId: "jun1848-01-club-shinshi-ceiling-form-use-gap",
      jun1848Category: "protection-gap",
      targetRef: "fleet.edn + yakuwari/club-shinshi.edn",
      purposeToProtect:
        "Ensure corporate outward publishing stays :voice-required while narrow self-labelled fiction/factory pipelines (ADR-2608291800) have truthful, unambiguous EDN representation.",
      observedFacts: [
        `fleet.edn sets :content.publish :voice-required globally via strictest-of ceiling.`,
        `${formVsUse.autonomousPublishExceptionRoles.join(" and ")} declare :content.publish :autonomous in yakuwari/club-shinshi.edn.`,
        "awai.registry/ceilinged-policy narrows runtime decisions to :voice-required while the role EDN text continues to display :autonomous.",
      ],
      hypotheses: [
        "Separating narrow self-labelled fiction/factory publish into a dedicated capability keyword may reduce reviewer confusion between Form and Use.",
        "Without alignment, future contributors may assume :autonomous in role files overrides fleet.edn or vice versa.",
      ],
      proposedChange:
        "Propose splitting the scoped ADR-2608291800 capability name (leaving outward corporate :content.publish strictly :voice-required) and recording explicit ceiling-narrowing receipts.",
      expectedEffect:
        "Eliminates silent Form-vs-Use mismatch between yakuwari/club-shinshi.edn and fleet.edn without widening outward publishing authority.",
      risks: [
        "Renaming a capability key could require coordinated updates in upstream kotoba-lang/yakuwari validators and club-shinshi scripts.",
        "Over-broadening any new capability name would bypass fleet ceiling protections.",
      ],
      verificationMethod:
        "Verify with awai.registry/ceiling-narrowings returning 0 unexpected entries and run negative test ensuring outward marketer :content.publish remains :voice-required.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: true,
      ...AUTHORITY_INVARIANTS,
    });
  }

  if (formVsUse.zeroGateRoles.length > 0) {
    proposals.push({
      proposalId: "jun1848-02-zero-gate-authored-roles",
      jun1848Category: "protection-gap",
      targetRef: "yakuwari/cloud-itonami.edn + yakuwari/club-shinshi.edn",
      purposeToProtect:
        "Prevent unbounded autonomy shading/drift where critical safety boundaries live only in :note prose instead of machine-verifiable EDN capability decisions.",
      observedFacts: [
        `${formVsUse.zeroGateRoles.length} authored roles carry 0 explicit :voice-required / :approval-required / :blocked entries: ${formVsUse.zeroGateRoles.join(", ")}.`,
        "cloud-itonami/domain-steward marks :domain.approved-proposal.commit as :autonomous while relying on external authority.api Passkey enforcement documented in :note prose.",
      ],
      hypotheses: [
        "Making external host-enforced gates visible in structured EDN metadata may prevent accidental drift during future refactors or runner migrations.",
      ],
      proposedChange:
        "Propose annotating zero-gate authored roles with explicit structured gate declarations (keeping fixed allowlist cleanup bounded and Passkey-bound commit fail-closed).",
      expectedEffect:
        "Raises explicit capability boundary coverage from 157/162 toward 162/162 without forcing unnecessary human clicks on bounded read/prune operations.",
      risks: [
        "Adding blanket :approval-required to safe idempotent hygiene roles (disk/git-maintainer) could create approval sludge.",
      ],
      verificationMethod:
        "Re-run runImplicitContractAudit and confirm zeroGateRoles count drops only where host/Passkey constraints are formally verified, with negative tests for unapproved commits.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: true,
      ...AUTHORITY_INVARIANTS,
    });
  }

  if (shading.summary.approvalBottleneckBusinesses.length > 0) {
    const activeBottlenecks = shading.summary.approvalBottleneckBusinesses.filter(
      (id) => !["oppai-fans", "yukkuri"].includes(id),
    );
    proposals.push({
      proposalId: "jun1848-03-approval-friction-delegation-review",
      jun1848Category: "over-confirmation-review",
      targetRef: "workforce.edn + businesses.edn (approval-heavy businesses)",
      purposeToProtect:
        "Preserve irreversible/safety/consent/funds gates (e.g. oppai-fans R18 minor protection, yukkuri/channel-truecrime real-person defamation, funds.move :blocked) while reducing avoidable confirmation friction inside already-authorized envelopes.",
      observedFacts: [
        `${shading.summary.approvalBottleneckBusinesses.length} businesses cross approvalRequiredRatio >= ${AUDIT_THRESHOLDS.approvalBottleneckRatio} with >= ${AUDIT_THRESHOLDS.approvalBottleneckMinCount} approval-required capabilities: ${shading.summary.approvalBottleneckBusinesses.join(", ")}.`,
        `Fleet totals: approval-required=${shading.summary.fleetTotals.approvalRequired}, voice-required=${shading.summary.fleetTotals.voiceRequired}, blocked=${shading.summary.fleetTotals.blocked} (approvalRequiredRatio=${shading.summary.fleetTotals.approvalRequiredRatio}).`,
        "Eight JSIC verticals (biyo, chuko-sha, inshoku, kekkon, manabi, shigoto, sumai, tabi) share template-pure approvalRequiredRatio=0.8571 (6/7 gated caps) despite businesses.edn noting no live host yet.",
      ],
      hypotheses: [
        "Some reversible, non-external operations inside pre-approved business envelopes may suffer confirmation fatigue once live hosts launch.",
        "Live approval wait-time measurements do not exist in journal/current.edn, so current ratios cannot yet distinguish true sludge from appropriate caution.",
      ],
      proposedChange: `After live journal telemetry is collected, review scoped delegation candidates among [${activeBottlenecks.join(", ")}] while keeping per-operation authority checks, stop/withdrawal, and audit receipts intact (explicitly excluding oppai-fans R18 and yukkuri/channel-truecrime).`,
      expectedEffect:
        "Targets reviewer attention toward genuinely irreversible decisions rather than routine template-inherited checks.",
      risks: [
        "Prematurely relaxing :approval-required without empirical wait/incident logs could degrade fail-closed safety.",
      ],
      verificationMethod:
        "Measure actual approval queue latency and reversal rate in journal/current.edn before any policy edit; require regression tests confirming irreversible and R18/real-person gates remain unchanged.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: true,
      ...AUTHORITY_INVARIANTS,
    });
  }

  if (signals.journalCurrentEntries === 0 || signals.journalRolloverNotImplemented) {
    proposals.push({
      proposalId: "jun1848-04-empty-journal-monitoring-gap",
      jun1848Category: "epistemic-gap",
      targetRef: "journal/current.edn + journal/proposals.edn + journal/README.md",
      purposeToProtect:
        "Maintain auditable, append-only runtime evidence (including quiet ticks) so contract decisions rest on observed behavior rather than static assumptions.",
      observedFacts: [
        `journal/current.edn is ${signals.journalCurrentBytes} bytes (${signals.journalCurrentEntries} non-comment EDN entries).`,
        `journal/proposals.edn is ${signals.journalProposalsBytes} bytes (${signals.journalProposalsEntries} non-comment EDN entries).`,
        `journal/runs.edn exists=${String(signals.journalRunsExists)}; journal/README.md documents DataLad rollover as not implemented yet.`,
      ],
      hypotheses: [
        "Live loop execution may be writing elsewhere or paused, leaving this repository unable to verify whether silence means idle health or stopped monitoring.",
      ],
      proposedChange:
        "Wire sanitized, PII-free append-only observation summaries (incl. quiet ticks and ceiling-narrowings counts) to journal/current.edn or document the canonical external telemetry sink with digest-verified snapshots.",
      expectedEffect:
        "Enables empirical measurement of monitoring coverage (Ostrom #4), real approval latency, and coordination overhead.",
      risks: [
        "Unbounded journal growth without rollover implementation could bloat git history.",
        "Committing unredacted logs could leak secrets or PII (violating ADR-0093 / G2).",
      ],
      verificationMethod:
        "Confirm schema-validated PII-free entries appear in read-only audit tests and enforce :journal/rollover-at-bytes (4194304) guard.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: false,
      ...AUTHORITY_INVARIANTS,
    });
  }

  const missingOstrom = ostrom.principles.filter((p) => p.status === "missing-gap");
  if (missingOstrom.length > 0) {
    proposals.push({
      proposalId: "jun1848-05-ostrom-missing-institutional-rules",
      jun1848Category: "institutional-gap",
      targetRef: "fleet.edn + osdk/ (additive institutional contracts)",
      purposeToProtect:
        "Long-term institutional resilience without sacrificing fail-closed safety or central legal boundaries.",
      observedFacts: [
        `Ostrom 8 audit found ${missingOstrom.length} missing-gap principles: ${missingOstrom.map((p) => p.principleId).join(", ")}.`,
        "fleet.edn encodes binary deny/allow gates and :queued-grace-ms=900000 (report-only) without graduated sanction ladders, collective-choice amendment rules, or dispute/appeal venues.",
      ],
      hypotheses: [
        "Adding lightweight graduated cooldown/reinstatement states, role-conflict appeal receipts, and structured amendment proposals may reduce both silent workarounds and brittle binary holds.",
      ],
      proposedChange:
        "Design additive, proposalOnly OSDK schemas for (1) graduated throttle/cooldown/reinstatement, (2) cross-role conflict/appeal receipts, and (3) documented rule-amendment review records.",
      expectedEffect:
        "Moves Ostrom #3, #5, and #6 from missing-gap toward explicit, testable institutional contracts.",
      risks: [
        "Over-engineering governance procedures could add sludge if applied to low-risk internal edits.",
      ],
      verificationMethod:
        "Verify new schemas with deterministic unit tests covering fail-closed fallback, appeal visibility, and zero silent authority escalation.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: true,
      ...AUTHORITY_INVARIANTS,
    });
  }

  if (signals.profilesDeclaresIgnoredRunnersNote || signals.workforceDeclaresCadenceDivergenceNote) {
    proposals.push({
      proposalId: "jun1848-06-profiles-runners-cadence-divergence",
      jun1848Category: "ossified-constraint",
      targetRef: "profiles.edn + workforce.edn",
      purposeToProtect:
        "Keep operational configuration honest so contributors do not edit inert fields expecting behavioral changes.",
      observedFacts: [
        `profiles.edn states :yakuwari/runners is never read by the fleet; only ${signals.profilesByKeyCount} explicit by-key entries deviate from :default (murakumo-main).`,
        "workforce.edn notes that real execution intervals come from resident-job.next-run-at under max-active 2 rather than declared :bot/cadence-minutes.",
      ],
      hypotheses: [
        "Inert declared fields encourage false mental models and duplicate maintenance effort across 27 businesses.",
      ],
      proposedChange:
        "Mark unconsumed :yakuwari/runners fields explicitly advisory in docs/OSDK audit views, or route them through one canonical profile projection after provider admission checks.",
      expectedEffect:
        "Reduces silent Form-vs-Use divergence between declared scheduling/runner metadata and actual execution behavior.",
      risks: [
        "Activating :claude-subscription without admission policy approval would cause provider denials.",
      ],
      verificationMethod:
        "Audit check asserting every active profile references only admitted providers and declared cadence is annotated as target/ceiling vs observed interval.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: true,
      ...AUTHORITY_INVARIANTS,
    });
  }

  const unmeasuredDefaults = shading.contractDefaultChecks.filter(
    (c) => c.measurementStatus === "contract-default-unmeasured",
  );
  if (unmeasuredDefaults.length > 0) {
    proposals.push({
      proposalId: "jun1848-07-unmeasured-contract-defaults",
      jun1848Category: "epistemic-gap",
      targetRef: "businesses.edn (:awai.businesses/wakuwaku-kizuna-contract)",
      purposeToProtect:
        "Prevent treating placeholder policy-shape defaults as empirically verified facts across heterogeneous businesses.",
      observedFacts: unmeasuredDefaults.map(
        (c) =>
          `${c.parameter}=${String(c.value)} is flagged ${c.measurementStatus} (provenance=${String(c.provenance)}, empiricalPrimaryMeasurement=${String(c.empiricalPrimaryMeasurement)}, perBusinessMeasuredCount=${c.perBusinessMeasuredCount}/${baseAudit.summary.totalBusinesses}).`,
      ),
      hypotheses: [
        "Optimal settleWindowDays and coordinationOverheadPerActive likely differ across creative -ka stewards, high-touch club memberships, and API/infra startups.",
      ],
      proposedChange:
        "Keep current values explicitly labelled contract-default-unmeasured until per-business telemetry receipts are collected and independently reviewed.",
      expectedEffect:
        "Prevents premature optimization on fabricated precision while providing a clean path to empirical calibration.",
      risks: [
        "Tuning defaults without baseline telemetry could destabilize tie validation or capacity budgets.",
      ],
      verificationMethod:
        "Verify businesses.edn retains :empirical-primary-measurement false until signed per-business observation receipts exist.",
      grantsPermissionToModify: false,
      preservesAuthorityCheck: true,
      preservesStopAndAudit: true,
      requiresOwner: false,
      ...AUTHORITY_INVARIANTS,
    });
  }

  return proposals;
}

// ---------------------------------------------------------------------------
// Top-level reproducible audit runner
// ---------------------------------------------------------------------------

export interface ImplicitContractAuditReport {
  readonly schema: typeof IMPLICIT_CONTRACT_AUDIT_SCHEMA;
  readonly repo: typeof REPO_FULL_NAME;
  readonly issue: typeof IMPLICIT_CONTRACT_AUDIT_ISSUE;
  readonly parentIssue: typeof IMPLICIT_CONTRACT_AUDIT_PARENT_ISSUE;
  readonly ledger: typeof IMPLICIT_CONTRACT_AUDIT_LEDGER;
  readonly jun1848Ref: typeof IMPLICIT_CONTRACT_AUDIT_JUN1848_REF;
  readonly botItem: typeof IMPLICIT_CONTRACT_AUDIT_BOT_ITEM;
  readonly handanScope: typeof IMPLICIT_CONTRACT_AUDIT_HANDAN_SCOPE;
  readonly baseWakuwakuAuditDigest: string;
  readonly authorityInvariants: typeof AUTHORITY_INVARIANTS;
  readonly observableSignals: RepoObservableSignals;
  readonly audit1FormVsUse: FormVsUseAuditResult;
  readonly audit2Ostrom8: OstromAuditResult;
  readonly audit3ShadingSludge: ShadingSludgeAuditResult;
  readonly audit4CrowdingOutControls: readonly CrowdingOutReferenceCase[];
  readonly audit5Jun1848Proposals: readonly Jun1848Proposal[];
  readonly auditDigest: string;
}

export function runImplicitContractAudit(
  repoRoot: string = join(import.meta.dirname, ".."),
): ImplicitContractAuditReport {
  const baseAudit = evaluateWakuwakuOrgAudit(repoRoot);
  const observableSignals = collectRepoObservableSignals(repoRoot);
  const audit1FormVsUse = runFormVsUseAudit(baseAudit, observableSignals);
  const audit2Ostrom8 = runOstrom8Audit(baseAudit, audit1FormVsUse, observableSignals);
  const audit3ShadingSludge = runShadingAndSludgeAudit(
    baseAudit,
    audit1FormVsUse,
    observableSignals,
  );
  const audit4CrowdingOutControls = runDefaultCrowdingOutControls();
  const audit5Jun1848Proposals = generateJun1848Proposals(
    baseAudit,
    audit1FormVsUse,
    audit2Ostrom8,
    audit3ShadingSludge,
    observableSignals,
  );

  const reportWithoutDigest = {
    schema: IMPLICIT_CONTRACT_AUDIT_SCHEMA,
    repo: REPO_FULL_NAME,
    issue: IMPLICIT_CONTRACT_AUDIT_ISSUE,
    parentIssue: IMPLICIT_CONTRACT_AUDIT_PARENT_ISSUE,
    ledger: IMPLICIT_CONTRACT_AUDIT_LEDGER,
    jun1848Ref: IMPLICIT_CONTRACT_AUDIT_JUN1848_REF,
    botItem: IMPLICIT_CONTRACT_AUDIT_BOT_ITEM,
    handanScope: IMPLICIT_CONTRACT_AUDIT_HANDAN_SCOPE,
    baseWakuwakuAuditDigest: baseAudit.auditDigest,
    authorityInvariants: AUTHORITY_INVARIANTS,
    observableSignals,
    audit1FormVsUse,
    audit2Ostrom8,
    audit3ShadingSludge,
    audit4CrowdingOutControls,
    audit5Jun1848Proposals,
  };

  return {
    ...reportWithoutDigest,
    auditDigest: sha256Canonical(reportWithoutDigest),
  };
}
