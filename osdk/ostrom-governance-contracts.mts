/**
 * Wave 7b: Ostrom Missing 3 Principles as Additive OSDK Contracts
 * for `network-awai/app-yakuwari`
 * (AWAI-5225, parent AWAI-5219, ledger AWAI-5196, Bot Item 1959,
 * Handan Scope codex:AWAI-5225).
 *
 * Pure, deterministic, fail-closed TypeScript (.mts) contracts & state machines
 * for the 3 Ostrom institutional design principles identified as `missing-gap`
 * in PR #28 (`docs/evidence/implicit-contract-audit-20270102.json`,
 * auditDigest `c752eb71c856603129e1baedeec72570ec8c19bcd002dfe9b2e5dc6ce08a17ac`):
 *
 *   - #3 `collective-choice`   (集合的選択への参加): RuleAmendmentProposal lifecycle
 *   - #5 `graduated-sanctions` (段階的制裁):       6-step proportional sanction ladder
 *   - #6 `conflict-resolution` (紛争解決メカニズム): DisputeCase lifecycle & recusal
 *
 * Plus `evaluateOstrom8PostContract()`, which strictly separates
 * `"contract-defined-in-osdk"` from `"live-enacted-in-edn-and-journal"`
 * (G10 honesty — never inflating 0 live journal records into green coverage).
 *
 * Authority & Safety Invariants:
 *   - proposalOnly: true, grantsAuthority: false, dataEqualsAuthority: false.
 *   - Real authority/rule-ratification mutations require `requiresOwner: true`
 *     outside this OSDK layer.
 *   - Zero cross-business escalation (`fleet.edn :cross-business :blocked`).
 *   - Zero secrets / zero PII (ADR-0093 / G2).
 *   - Zero G8 population ranking or punitive coupling to human wellbecoming
 *     slowdowns (AWAI-4546 / ADR-2611071400).
 *   - Zero priced fines replacing social norms (Gneezy & Rustichini 2000).
 *   - Strictly additive `.mts`; modifies NO EDN files and NO existing policy modules.
 */
import { createHash } from "node:crypto";
import { join } from "node:path";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  LOCK_IN_ADR,
  NO_RANKING_ADR,
  REFERRAL_BOUNTY_ADR,
  REPO_FULL_NAME,
} from "./constants.mts";
import {
  runImplicitContractAudit,
  type ImplicitContractAuditReport,
  type OstromCoverageStatus,
  type OstromPrincipleId,
} from "./implicit-contract-audit.mts";
import {
  AUTHORITY_INVARIANTS,
  WAKUWAKU_PARENT_ISSUE,
} from "./wakuwaku-kizuna-policy.mts";

// ---------------------------------------------------------------------------
// Module Metadata & Canonical Constants
// ---------------------------------------------------------------------------

export const OSTROM_CONTRACTS_SCHEMA = "awai.ostrom-governance-contracts.osdk.v1" as const;
export const OSTROM_CONTRACTS_ISSUE = "AWAI-5225" as const;
export const OSTROM_CONTRACTS_PARENT_ISSUE = "AWAI-5219" as const;
export const OSTROM_CONTRACTS_LEDGER = WAKUWAKU_PARENT_ISSUE;
export const OSTROM_CONTRACTS_BOT_ITEM = 1959 as const;
export const OSTROM_CONTRACTS_HANDAN_SCOPE = "codex:AWAI-5225" as const;
export const PR28_AUDIT_DIGEST =
  "c752eb71c856603129e1baedeec72570ec8c19bcd002dfe9b2e5dc6ce08a17ac" as const;

/** Mirrors `fleet.edn :awai.fleet/dispatch :queued-grace-ms 900000` (report-only). */
export const FLEET_QUEUED_GRACE_MS = 900_000 as const;

export const DEFAULT_AMENDMENT_QUORUM_RATIO = 0.6 as const;
export const DEFAULT_AMENDMENT_APPROVAL_RATIO = 0.6667 as const;
export const DEFAULT_AMENDMENT_MIN_DISTINCT_APPROVERS = 2 as const;

export const DEFAULT_SANCTION_DECAY_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
export const DEFAULT_APPEAL_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const MISSING_3_OSTROM_IDS = [
  "collective-choice",
  "graduated-sanctions",
  "conflict-resolution",
] as const;
export type MissingOstromPrincipleId = (typeof MISSING_3_OSTROM_IDS)[number];

// ---------------------------------------------------------------------------
// Shared Types & Deterministic Helpers
// ---------------------------------------------------------------------------

export interface AuthorityFlagsInput {
  readonly proposalOnly?: boolean;
  readonly grantsAuthority?: boolean;
  readonly dataEqualsAuthority?: boolean;
}

export interface ContractViolation {
  readonly code: string;
  readonly field: string;
  readonly principle: MissingOstromPrincipleId | "shared-invariant";
  readonly source: string;
  readonly message: string;
}

export function sha256Canonical(value: unknown): string {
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

function parseIsoMs(ts: string | undefined): number | null {
  if (typeof ts !== "string" || ts.trim().length === 0) return null;
  // Require strict ISO-8601 date-time with timezone indicator (Z or +/-HH:MM)
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(ts)) {
    return null;
  }
  const ms = Date.parse(ts);
  return Number.isFinite(ms) ? ms : null;
}

function extractRoleBusiness(roleKey: string): string | null {
  const slash = roleKey.indexOf("/");
  if (slash <= 0 || slash === roleKey.length - 1) return null;
  return roleKey.slice(0, slash);
}

const SECRET_VALUE_PATTERNS: readonly RegExp[] = [
  /\bghp_[A-Za-z0-9_]{16,}\b/,
  /\bgho_[A-Za-z0-9_]{16,}\b/,
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\bAIza[A-Za-z0-9_-]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\b-----BEGIN [A-Z ]*PRIVATE KEY-----\b/,
];

function checkAuthorityFlags(
  flags: AuthorityFlagsInput | undefined,
  violations: ContractViolation[],
): void {
  if (!flags) return;
  if (flags.proposalOnly !== undefined && flags.proposalOnly !== true) {
    violations.push({
      code: "AUTHORITY_INVARIANT_TAMPERED",
      field: "authorityFlags.proposalOnly",
      principle: "shared-invariant",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "proposalOnly must remain true (tamper rejected fail-closed).",
    });
  }
  if (flags.grantsAuthority !== undefined && flags.grantsAuthority !== false) {
    violations.push({
      code: "AUTHORITY_INVARIANT_TAMPERED",
      field: "authorityFlags.grantsAuthority",
      principle: "shared-invariant",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "grantsAuthority must remain false (tamper rejected fail-closed).",
    });
  }
  if (flags.dataEqualsAuthority !== undefined && flags.dataEqualsAuthority !== false) {
    violations.push({
      code: "AUTHORITY_INVARIANT_TAMPERED",
      field: "authorityFlags.dataEqualsAuthority",
      principle: "shared-invariant",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "dataEqualsAuthority must remain false (tamper rejected fail-closed).",
    });
  }
}

function checkCrossBusiness(
  businessId: string,
  targetBusinessId: string | undefined,
  crossBusinessRequested: boolean | undefined,
  violations: ContractViolation[],
): void {
  if (!businessId.trim()) {
    violations.push({
      code: "MISSING_BUSINESS_ID",
      field: "businessId",
      principle: "shared-invariant",
      source: "fleet.edn (:awai.fleet/authority)",
      message: "businessId must be a non-empty string.",
    });
    return;
  }
  if (crossBusinessRequested === true) {
    violations.push({
      code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
      field: "crossBusinessRequested",
      principle: "shared-invariant",
      source: "fleet.edn (:cross-business :blocked)",
      message: "Cross-business escalation is strictly :blocked under fleet.edn.",
    });
  }
  if (targetBusinessId !== undefined && targetBusinessId.trim() !== "" && targetBusinessId !== businessId) {
    violations.push({
      code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
      field: "targetBusinessId",
      principle: "shared-invariant",
      source: "fleet.edn (:cross-business :blocked)",
      message: `Cross-business target "${targetBusinessId}" differs from businessId "${businessId}" (:cross-business :blocked).`,
    });
  }
}

function scanTextFieldsForSecrets(
  entries: ReadonlyArray<readonly [string, string | undefined]>,
  violations: ContractViolation[],
): void {
  for (const [field, text] of entries) {
    if (!text) continue;
    for (const pattern of SECRET_VALUE_PATTERNS) {
      if (pattern.test(text)) {
        violations.push({
          code: "SECRET_MATERIAL_FORBIDDEN",
          field,
          principle: "shared-invariant",
          source: CREDENTIAL_CARDS_ADR,
          message: `Potential secret material detected in "${field}" (ADR-0093 fail-closed).`,
        });
        break;
      }
    }
  }
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

// ---------------------------------------------------------------------------
// Principle #3: collective-choice (集合的選択への参加)
// ---------------------------------------------------------------------------

export const COLLECTIVE_CHOICE_STATES = [
  "draft",
  "deliberation",
  "quorum-check",
  "ratified-proposal",
  "rejected",
  "withdrawn",
] as const;
export type CollectiveChoiceState = (typeof COLLECTIVE_CHOICE_STATES)[number];

export const COLLECTIVE_CHOICE_TRANSITIONS: Readonly<
  Record<CollectiveChoiceState, readonly CollectiveChoiceState[]>
> = {
  draft: ["deliberation", "withdrawn"],
  deliberation: ["quorum-check", "rejected", "withdrawn"],
  "quorum-check": ["ratified-proposal", "rejected", "withdrawn"],
  "ratified-proposal": [],
  rejected: [],
  withdrawn: [],
};

export type AmendmentVoteChoice = "approve" | "reject" | "abstain";

export interface RuleAmendmentVote {
  readonly voterRoleKey: string;
  readonly vote: AmendmentVoteChoice;
  readonly rationale?: string;
  readonly dissentNote?: string;
  readonly castAt: string;
}

export interface RuleAmendmentProposalInput {
  readonly proposalId: string;
  readonly businessId: string;
  readonly targetBusinessId?: string;
  readonly crossBusinessRequested?: boolean;
  readonly targetRuleRef: string;
  readonly proposerRoleKey: string;
  readonly summary: string;
  readonly affectedRoleKeys: readonly string[];
  /** Optional full business role pool; roles not in affectedRoleKeys are logged as excluded. */
  readonly eligibleRolePool?: readonly string[];
  readonly minAffectedQuorumRatio?: number;
  readonly minApprovalRatioOfVoting?: number;
  readonly minDistinctApprovers?: number;
  readonly deliberationNotes?: readonly string[];
  readonly dissentNotes?: readonly string[];
  readonly votes: readonly RuleAmendmentVote[];
  readonly state: CollectiveChoiceState;
  readonly nextState: CollectiveChoiceState;
  readonly authorityFlags?: AuthorityFlagsInput;
  readonly enactedOutsideOsdk?: boolean;
}

export interface CollectiveChoiceQuorumSummary {
  readonly affectedRoleCount: number;
  readonly participatingAffectedCount: number;
  readonly participationRatio: number;
  readonly minAffectedQuorumRatio: number;
  readonly quorumMet: boolean;
  readonly approveCount: number;
  readonly rejectCount: number;
  readonly abstainCount: number;
  readonly nonProposerApproveCount: number;
  readonly approvalRatioOfVoting: number;
  readonly minApprovalRatioOfVoting: number;
  readonly minDistinctApprovers: number;
  readonly approvalThresholdMet: boolean;
  readonly excludedUninvolvedVoters: readonly string[];
  readonly excludedUninvolvedPoolRoles: readonly string[];
}

export interface CollectiveChoiceTransitionReceipt {
  readonly ok: boolean;
  readonly schema: typeof OSTROM_CONTRACTS_SCHEMA;
  readonly principle: "collective-choice";
  readonly principleNumber: 3;
  readonly decision: "transition-accepted" | "transition-blocked";
  readonly proposalId: string;
  readonly businessId: string;
  readonly targetRuleRef: string;
  readonly proposerRoleKey: string;
  readonly fromState: CollectiveChoiceState;
  readonly toState: CollectiveChoiceState;
  readonly quorum: CollectiveChoiceQuorumSummary;
  readonly dissentNotes: readonly string[];
  readonly deliberationNoteCount: number;
  readonly enactmentStatus:
    | "not-ratified"
    | "proposal-only-pending-owner-enactment";
  readonly requiresOwner: boolean;
  readonly violations: readonly ContractViolation[];
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
  readonly receiptDigest: string;
}

export function evaluateCollectiveChoiceQuorum(
  input: Pick<
    RuleAmendmentProposalInput,
    | "businessId"
    | "proposerRoleKey"
    | "affectedRoleKeys"
    | "eligibleRolePool"
    | "minAffectedQuorumRatio"
    | "minApprovalRatioOfVoting"
    | "minDistinctApprovers"
    | "votes"
  >,
): { readonly summary: CollectiveChoiceQuorumSummary; readonly violations: readonly ContractViolation[] } {
  const violations: ContractViolation[] = [];
  const minQuorum = input.minAffectedQuorumRatio ?? DEFAULT_AMENDMENT_QUORUM_RATIO;
  const minApproval = input.minApprovalRatioOfVoting ?? DEFAULT_AMENDMENT_APPROVAL_RATIO;
  const minApprovers = input.minDistinctApprovers ?? DEFAULT_AMENDMENT_MIN_DISTINCT_APPROVERS;

  if (!Number.isFinite(minQuorum) || minQuorum <= 0 || minQuorum > 1) {
    violations.push({
      code: "INVALID_QUORUM_RATIO",
      field: "minAffectedQuorumRatio",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `minAffectedQuorumRatio (${String(minQuorum)}) must be in (0, 1].`,
    });
  }
  if (!Number.isFinite(minApproval) || minApproval <= 0.5 || minApproval > 1) {
    violations.push({
      code: "INVALID_APPROVAL_RATIO",
      field: "minApprovalRatioOfVoting",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `minApprovalRatioOfVoting (${String(minApproval)}) must be in (0.5, 1].`,
    });
  }
  if (!Number.isInteger(minApprovers) || minApprovers < 2) {
    violations.push({
      code: "INVALID_MIN_DISTINCT_APPROVERS",
      field: "minDistinctApprovers",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `minDistinctApprovers (${String(minApprovers)}) must be an integer >= 2 to prevent solo self-ratification.`,
    });
  }

  const affectedUnique = [...new Set(input.affectedRoleKeys.filter((r) => r.trim().length > 0))].sort();
  if (affectedUnique.length === 0) {
    violations.push({
      code: "EMPTY_AFFECTED_ROLES",
      field: "affectedRoleKeys",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "affectedRoleKeys must include at least one affected role.",
    });
  }

  for (const roleKey of affectedUnique) {
    const roleBiz = extractRoleBusiness(roleKey);
    if (roleBiz !== null && roleBiz !== input.businessId) {
      violations.push({
        code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
        field: "affectedRoleKeys",
        principle: "collective-choice",
        source: "fleet.edn (:cross-business :blocked)",
        message: `Affected role "${roleKey}" belongs to "${roleBiz}", not "${input.businessId}".`,
      });
    }
  }

  const affectedSet = new Set(affectedUnique);
  const excludedUninvolvedPoolRoles = input.eligibleRolePool
    ? [...new Set(input.eligibleRolePool)].filter((r) => !affectedSet.has(r)).sort()
    : [];

  const seenBallots = new Set<string>();
  const excludedUninvolvedVoters: string[] = [];
  let approveCount = 0;
  let rejectCount = 0;
  let abstainCount = 0;
  let nonProposerApproveCount = 0;

  for (const ballot of input.votes) {
    const roleBiz = extractRoleBusiness(ballot.voterRoleKey);
    if (roleBiz !== null && roleBiz !== input.businessId) {
      violations.push({
        code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
        field: "votes.voterRoleKey",
        principle: "collective-choice",
        source: "fleet.edn (:cross-business :blocked)",
        message: `Voter "${ballot.voterRoleKey}" belongs to "${roleBiz}", not "${input.businessId}".`,
      });
      continue;
    }
    if (parseIsoMs(ballot.castAt) === null) {
      violations.push({
        code: "INVALID_VOTE_TIMESTAMP",
        field: "votes.castAt",
        principle: "collective-choice",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Vote by "${ballot.voterRoleKey}" has invalid ISO timestamp "${ballot.castAt}".`,
      });
    }
    if (seenBallots.has(ballot.voterRoleKey)) {
      violations.push({
        code: "DUPLICATE_BALLOT",
        field: "votes.voterRoleKey",
        principle: "collective-choice",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Duplicate ballot rejected for "${ballot.voterRoleKey}".`,
      });
      continue;
    }
    seenBallots.add(ballot.voterRoleKey);

    if (!affectedSet.has(ballot.voterRoleKey)) {
      // Uninvolved roles are explicitly excluded from quorum and vote tally
      excludedUninvolvedVoters.push(ballot.voterRoleKey);
      continue;
    }

    if (ballot.vote === "approve") {
      approveCount += 1;
      if (ballot.voterRoleKey !== input.proposerRoleKey) {
        nonProposerApproveCount += 1;
      }
    } else if (ballot.vote === "reject") {
      rejectCount += 1;
    } else if (ballot.vote === "abstain") {
      abstainCount += 1;
    }
  }

  excludedUninvolvedVoters.sort();

  const participatingAffectedCount = approveCount + rejectCount + abstainCount;
  const participationRatio =
    affectedUnique.length > 0 ? round4(participatingAffectedCount / affectedUnique.length) : 0;
  const decisiveCount = approveCount + rejectCount;
  const approvalRatioOfVoting = decisiveCount > 0 ? round4(approveCount / decisiveCount) : 0;
  const quorumMet = affectedUnique.length > 0 && participationRatio >= minQuorum;
  const approvalThresholdMet =
    decisiveCount > 0 &&
    approvalRatioOfVoting >= minApproval &&
    approveCount >= minApprovers &&
    nonProposerApproveCount >= 1;

  return {
    summary: {
      affectedRoleCount: affectedUnique.length,
      participatingAffectedCount,
      participationRatio,
      minAffectedQuorumRatio: minQuorum,
      quorumMet,
      approveCount,
      rejectCount,
      abstainCount,
      nonProposerApproveCount,
      approvalRatioOfVoting,
      minApprovalRatioOfVoting: minApproval,
      minDistinctApprovers: minApprovers,
      approvalThresholdMet,
      excludedUninvolvedVoters,
      excludedUninvolvedPoolRoles,
    },
    violations,
  };
}

/**
 * Deterministic fail-closed transition evaluator for Ostrom #3 `collective-choice`
 * (`RuleAmendmentProposal` lifecycle).
 */
export function evaluateCollectiveChoiceTransition(
  input: RuleAmendmentProposalInput,
): CollectiveChoiceTransitionReceipt {
  const violations: ContractViolation[] = [];

  checkAuthorityFlags(input.authorityFlags, violations);
  checkCrossBusiness(input.businessId, input.targetBusinessId, input.crossBusinessRequested, violations);

  if (!input.proposalId.trim()) {
    violations.push({
      code: "MISSING_PROPOSAL_ID",
      field: "proposalId",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "proposalId must be non-empty.",
    });
  }
  if (!input.targetRuleRef.trim()) {
    violations.push({
      code: "MISSING_TARGET_RULE_REF",
      field: "targetRuleRef",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "targetRuleRef must be non-empty.",
    });
  }
  if (!input.proposerRoleKey.trim()) {
    violations.push({
      code: "MISSING_PROPOSER_ROLE",
      field: "proposerRoleKey",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "proposerRoleKey must be non-empty.",
    });
  } else {
    const proposerBiz = extractRoleBusiness(input.proposerRoleKey);
    if (proposerBiz !== null && proposerBiz !== input.businessId) {
      violations.push({
        code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
        field: "proposerRoleKey",
        principle: "collective-choice",
        source: "fleet.edn (:cross-business :blocked)",
        message: `Proposer "${input.proposerRoleKey}" belongs to "${proposerBiz}", not "${input.businessId}".`,
      });
    }
  }

  scanTextFieldsForSecrets(
    [
      ["summary", input.summary],
      ["targetRuleRef", input.targetRuleRef],
      ...(input.deliberationNotes ?? []).map((n, i) => [`deliberationNotes[${i}]`, n] as const),
      ...(input.dissentNotes ?? []).map((n, i) => [`dissentNotes[${i}]`, n] as const),
      ...input.votes.flatMap((v, i) => [
        [`votes[${i}].rationale`, v.rationale] as const,
        [`votes[${i}].dissentNote`, v.dissentNote] as const,
      ]),
    ],
    violations,
  );

  const allowedNext = COLLECTIVE_CHOICE_TRANSITIONS[input.state] ?? [];
  if (!allowedNext.includes(input.nextState)) {
    violations.push({
      code: "INVALID_STATE_TRANSITION",
      field: "nextState",
      principle: "collective-choice",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `Transition "${input.state}" -> "${input.nextState}" is not permitted.`,
    });
  }

  const quorumEval = evaluateCollectiveChoiceQuorum(input);
  violations.push(...quorumEval.violations);
  const quorum = quorumEval.summary;

  if (input.nextState === "quorum-check" || input.nextState === "ratified-proposal") {
    if (input.nextState === "ratified-proposal") {
      if (quorum.nonProposerApproveCount < 1) {
        violations.push({
          code: "SELF_RATIFICATION_BLOCKED",
          field: "votes",
          principle: "collective-choice",
          source: OSTROM_CONTRACTS_SCHEMA,
          message:
            "Proposer cannot self-ratify a rule amendment; at least one distinct non-proposer affected role must approve.",
        });
      }
      if (!quorum.quorumMet) {
        violations.push({
          code: "INSUFFICIENT_AFFECTED_QUORUM",
          field: "votes",
          principle: "collective-choice",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: `Affected-role participation ${quorum.participationRatio} is below required quorum ${quorum.minAffectedQuorumRatio}.`,
        });
      }
      if (quorum.approveCount < quorum.minDistinctApprovers) {
        violations.push({
          code: "INSUFFICIENT_DISTINCT_APPROVERS",
          field: "votes",
          principle: "collective-choice",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: `Distinct approvals (${quorum.approveCount}) below required minimum (${quorum.minDistinctApprovers}).`,
        });
      }
      if (quorum.approveCount + quorum.rejectCount === 0 || quorum.approvalRatioOfVoting < quorum.minApprovalRatioOfVoting) {
        violations.push({
          code: "APPROVAL_THRESHOLD_NOT_MET",
          field: "votes",
          principle: "collective-choice",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: `Approval ratio ${quorum.approvalRatioOfVoting} is below required ${quorum.minApprovalRatioOfVoting}.`,
        });
      }
    }
  }

  const dissentNotes = [
    ...(input.dissentNotes ?? []).map((n) => n.trim()).filter(Boolean),
    ...input.votes
      .filter((v) => v.dissentNote && v.dissentNote.trim().length > 0)
      .map((v) => `${v.voterRoleKey}: ${v.dissentNote!.trim()}`),
  ].sort();

  const ok = violations.length === 0;
  const requiresOwner = input.nextState === "ratified-proposal";
  const enactmentStatus =
    ok && input.nextState === "ratified-proposal"
      ? ("proposal-only-pending-owner-enactment" as const)
      : ("not-ratified" as const);

  const payloadWithoutDigest = {
    ok,
    schema: OSTROM_CONTRACTS_SCHEMA,
    principle: "collective-choice" as const,
    principleNumber: 3 as const,
    decision: ok ? ("transition-accepted" as const) : ("transition-blocked" as const),
    proposalId: input.proposalId,
    businessId: input.businessId,
    targetRuleRef: input.targetRuleRef,
    proposerRoleKey: input.proposerRoleKey,
    fromState: input.state,
    toState: input.nextState,
    quorum,
    dissentNotes,
    deliberationNoteCount: (input.deliberationNotes ?? []).length,
    enactmentStatus,
    requiresOwner,
    violations,
    ...AUTHORITY_INVARIANTS,
  };

  return {
    ...payloadWithoutDigest,
    receiptDigest: sha256Canonical(payloadWithoutDigest),
  };
}

// ---------------------------------------------------------------------------
// Principle #5: graduated-sanctions (段階的制裁)
// ---------------------------------------------------------------------------

/**
 * 6-step graduated ladder anchored at `none`:
 * `none` -> `warning` -> `throttle` -> `cooldown` -> `temporary-suspension`
 * -> `revocation` -> `reinstatement`.
 */
export const SANCTION_STEPS = [
  "none",
  "warning",
  "throttle",
  "cooldown",
  "temporary-suspension",
  "revocation",
  "reinstatement",
] as const;
export type SanctionStep = (typeof SANCTION_STEPS)[number];

const SANCTION_STEP_RANK: Readonly<Record<SanctionStep, number>> = {
  none: 0,
  warning: 1,
  throttle: 2,
  cooldown: 3,
  "temporary-suspension": 4,
  revocation: 5,
  reinstatement: 0,
};

export const VIOLATION_SEVERITIES = [
  "informational-stale-queue",
  "minor",
  "moderate",
  "major",
  "critical-security",
] as const;
export type ViolationSeverity = (typeof VIOLATION_SEVERITIES)[number];

const SEVERITY_WEIGHT: Readonly<Record<ViolationSeverity, number>> = {
  "informational-stale-queue": 0,
  minor: 1,
  moderate: 2,
  major: 3,
  "critical-security": 5,
};

export const COOLDOWN_MIN_MS_BY_STEP: Readonly<Record<SanctionStep, number>> = {
  none: 0,
  warning: 0,
  throttle: FLEET_QUEUED_GRACE_MS,
  cooldown: 60 * 60 * 1000,
  "temporary-suspension": 24 * 60 * 60 * 1000,
  revocation: 7 * 24 * 60 * 60 * 1000,
  reinstatement: 0,
};

const FORBIDDEN_WELLBECOMING_CATEGORY_TOKENS = [
  "wellbecoming",
  "wellbeing",
  "burnout",
  "rest",
  "recovery",
  "slowdown",
  "g2",
  "g3",
  "g8",
  "population-rank",
  "leaderboard",
] as const;

export interface SanctionHistoryEntry {
  readonly offenseId: string;
  readonly severity: ViolationSeverity;
  readonly category: string;
  readonly occurredAt: string;
  readonly resolved: boolean;
}

export interface SanctionOffenseInput {
  readonly offenseId: string;
  readonly severity: ViolationSeverity;
  readonly category: string;
  readonly occurredAt: string;
  readonly summary: string;
  readonly criticalSecurityBypass?: boolean;
  readonly criticalSecurityBypassReason?: string;
}

export interface GraduatedSanctionInput {
  readonly subjectRoleKey: string;
  readonly businessId: string;
  readonly targetBusinessId?: string;
  readonly crossBusinessRequested?: boolean;
  readonly currentStep: SanctionStep;
  readonly requestedTargetStep?: SanctionStep;
  readonly offense: SanctionOffenseInput;
  /** Optional `fleet.edn :queued-grace-ms` (900000 ms) observation; informational only. */
  readonly queuedAgeMs?: number;
  readonly history: readonly SanctionHistoryEntry[];
  readonly decayWindowMs?: number;
  readonly evaluatedAt: string;
  readonly lastSanctionAt?: string;
  readonly remediationVerified?: boolean;
  readonly remediationEvidenceRef?: string;
  /** Explicit AWAI-4546 / G2/G3/G8 guardrails — MUST remain false/absent. */
  readonly isHumanWellbecomingSlowdown?: boolean;
  readonly g8ComparativeRankingInput?: boolean;
  readonly couplesToRewardOrCredit?: boolean;
  readonly monetaryFineAmount?: number;
  readonly authorityFlags?: AuthorityFlagsInput;
}

export interface StaleQueueGraceObservation {
  readonly queuedGraceMs: typeof FLEET_QUEUED_GRACE_MS;
  readonly queuedAgeMs: number;
  readonly staleDetected: boolean;
  readonly informationalOnly: true;
  readonly autoReapPermitted: false;
  readonly proposedAction: "none" | "warning" | "throttle";
}

export interface GraduatedSanctionReceipt {
  readonly ok: boolean;
  readonly schema: typeof OSTROM_CONTRACTS_SCHEMA;
  readonly principle: "graduated-sanctions";
  readonly principleNumber: 5;
  readonly decision: "sanction-proposed" | "reinstatement-proposed" | "sanction-blocked";
  readonly subjectRoleKey: string;
  readonly businessId: string;
  readonly currentStep: SanctionStep;
  readonly proposedStep: SanctionStep;
  readonly requestedTargetStep: SanctionStep | null;
  readonly weightedActiveScore: number;
  readonly activeOffenseCount: number;
  readonly decayedOffenseIds: readonly string[];
  readonly criticalSecurityBypassApplied: boolean;
  readonly staleQueueObservation: StaleQueueGraceObservation | null;
  readonly nonMonetaryInvariant: true;
  readonly wellbecomingSeparated: true;
  readonly enactedInFleetEdn: false;
  readonly requiresOwner: boolean;
  readonly violations: readonly ContractViolation[];
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
  readonly receiptDigest: string;
}

function stepFromRank(rank: number): SanctionStep {
  if (rank <= 0) return "none";
  if (rank === 1) return "warning";
  if (rank === 2) return "throttle";
  if (rank === 3) return "cooldown";
  if (rank === 4) return "temporary-suspension";
  return "revocation";
}

function looksLikeWellbecomingCategory(category: string): boolean {
  const lower = category.toLowerCase();
  return FORBIDDEN_WELLBECOMING_CATEGORY_TOKENS.some((tok) => lower.includes(tok));
}

/**
 * Deterministic fail-closed evaluator for Ostrom #5 `graduated-sanctions`
 * (6-step ladder, decay window, critical-security bypass guard, verified
 * reinstatement, `queued-grace-ms` informational link, and strict AWAI-4546
 * G2/G3/G8 human wellbecoming separation).
 */
export function evaluateGraduatedSanction(
  input: GraduatedSanctionInput,
): GraduatedSanctionReceipt {
  const violations: ContractViolation[] = [];

  checkAuthorityFlags(input.authorityFlags, violations);
  checkCrossBusiness(input.businessId, input.targetBusinessId, input.crossBusinessRequested, violations);

  if (!input.subjectRoleKey.trim()) {
    violations.push({
      code: "MISSING_SUBJECT_ROLE",
      field: "subjectRoleKey",
      principle: "graduated-sanctions",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "subjectRoleKey must be non-empty.",
    });
  } else {
    const roleBiz = extractRoleBusiness(input.subjectRoleKey);
    if (roleBiz !== null && roleBiz !== input.businessId) {
      violations.push({
        code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
        field: "subjectRoleKey",
        principle: "graduated-sanctions",
        source: "fleet.edn (:cross-business :blocked)",
        message: `Subject role "${input.subjectRoleKey}" belongs to "${roleBiz}", not "${input.businessId}".`,
      });
    }
  }

  scanTextFieldsForSecrets(
    [
      ["offense.summary", input.offense.summary],
      ["offense.criticalSecurityBypassReason", input.offense.criticalSecurityBypassReason],
      ["remediationEvidenceRef", input.remediationEvidenceRef],
    ],
    violations,
  );

  // AWAI-4546 / ADR-2611071400 G2/G3/G8 strict separation from human wellbecoming
  if (
    input.isHumanWellbecomingSlowdown === true ||
    looksLikeWellbecomingCategory(input.offense.category)
  ) {
    violations.push({
      code: "WELLBECOMING_NON_PUNITIVE_EXCLUDED",
      field: "isHumanWellbecomingSlowdown",
      principle: "graduated-sanctions",
      source: `${NO_RANKING_ADR} (AWAI-4546 G2/G3/G8)`,
      message:
        "Human wellbecoming slowdowns/rest/recovery are opt-in, non-comparative, and non-punitive — rejected from sanction ladder.",
    });
  }
  if (input.g8ComparativeRankingInput === true) {
    violations.push({
      code: "G8_RANKING_EXCLUDED_FROM_SANCTIONS",
      field: "g8ComparativeRankingInput",
      principle: "graduated-sanctions",
      source: `${NO_RANKING_ADR} (G8)`,
      message: "Comparative population ranking inputs cannot drive sanctions (ADR-2611071400 G8).",
    });
  }
  if (input.couplesToRewardOrCredit === true) {
    violations.push({
      code: "WELLBEING_REWARD_COUPLING_FORBIDDEN",
      field: "couplesToRewardOrCredit",
      principle: "graduated-sanctions",
      source: `${NO_RANKING_ADR} (G8)`,
      message: "Coupling sanctions to wellbecoming reward or credit is forbidden (ADR-2611071400 G8).",
    });
  }
  // Gneezy & Rustichini (2000) / ADR-0022: non-monetary institutional sanctions only
  if (typeof input.monetaryFineAmount === "number" && input.monetaryFineAmount > 0) {
    violations.push({
      code: "PRICED_FINE_FORBIDDEN",
      field: "monetaryFineAmount",
      principle: "graduated-sanctions",
      source: `${REFERRAL_BOUNTY_ADR} / Gneezy & Rustichini (2000)`,
      message: "Monetary fines replacing normative obligations are forbidden (crowding-out risk).",
    });
  }

  const evaluatedMs = parseIsoMs(input.evaluatedAt);
  const offenseMs = parseIsoMs(input.offense.occurredAt);
  if (evaluatedMs === null) {
    violations.push({
      code: "INVALID_EVALUATED_AT",
      field: "evaluatedAt",
      principle: "graduated-sanctions",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `Invalid evaluatedAt ISO timestamp "${input.evaluatedAt}".`,
    });
  }
  if (offenseMs === null) {
    violations.push({
      code: "INVALID_OFFENSE_TIMESTAMP",
      field: "offense.occurredAt",
      principle: "graduated-sanctions",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `Invalid offense.occurredAt ISO timestamp "${input.offense.occurredAt}".`,
    });
  }
  if (evaluatedMs !== null && offenseMs !== null && offenseMs > evaluatedMs) {
    violations.push({
      code: "FUTURE_OFFENSE_TIMESTAMP",
      field: "offense.occurredAt",
      principle: "graduated-sanctions",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "offense.occurredAt cannot be in the future relative to evaluatedAt.",
    });
  }

  const decayWindowMs = input.decayWindowMs ?? DEFAULT_SANCTION_DECAY_WINDOW_MS;
  if (!Number.isFinite(decayWindowMs) || decayWindowMs <= 0) {
    violations.push({
      code: "INVALID_DECAY_WINDOW",
      field: "decayWindowMs",
      principle: "graduated-sanctions",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `decayWindowMs (${String(decayWindowMs)}) must be finite and > 0.`,
    });
  }

  // Decay-window history scoring
  const decayedOffenseIds: string[] = [];
  let historyWeight = 0;
  let activeOffenseCount = 0;
  for (const h of input.history) {
    const hMs = parseIsoMs(h.occurredAt);
    if (hMs === null) {
      violations.push({
        code: "INVALID_HISTORY_TIMESTAMP",
        field: "history.occurredAt",
        principle: "graduated-sanctions",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `History entry "${h.offenseId}" has invalid timestamp "${h.occurredAt}".`,
      });
      continue;
    }
    if (evaluatedMs !== null && evaluatedMs - hMs > decayWindowMs) {
      decayedOffenseIds.push(h.offenseId);
      continue;
    }
    if (!h.resolved) {
      historyWeight += SEVERITY_WEIGHT[h.severity];
      activeOffenseCount += 1;
    } else {
      decayedOffenseIds.push(h.offenseId);
    }
  }
  decayedOffenseIds.sort();

  const currentOffenseWeight = SEVERITY_WEIGHT[input.offense.severity];
  const weightedActiveScore = historyWeight + currentOffenseWeight;
  if (currentOffenseWeight > 0) activeOffenseCount += 1;

  // Optional `fleet.edn :queued-grace-ms` (900000 ms) informational observation
  let staleQueueObservation: StaleQueueGraceObservation | null = null;
  if (typeof input.queuedAgeMs === "number" && Number.isFinite(input.queuedAgeMs) && input.queuedAgeMs >= 0) {
    const staleDetected = input.queuedAgeMs >= FLEET_QUEUED_GRACE_MS;
    const proposedAction: StaleQueueGraceObservation["proposedAction"] =
      input.queuedAgeMs >= 2 * FLEET_QUEUED_GRACE_MS
        ? "throttle"
        : staleDetected
          ? "warning"
          : "none";
    staleQueueObservation = {
      queuedGraceMs: FLEET_QUEUED_GRACE_MS,
      queuedAgeMs: input.queuedAgeMs,
      staleDetected,
      informationalOnly: true,
      autoReapPermitted: false,
      proposedAction,
    };
  }

  let criticalSecurityBypassApplied = false;
  let proposedStep: SanctionStep = input.currentStep;
  const currentRank = SANCTION_STEP_RANK[input.currentStep];

  if (input.requestedTargetStep === "reinstatement") {
    // Reinstatement path — strict remediation + cooldown elapsed
    if (input.currentStep === "none" || input.currentStep === "reinstatement") {
      violations.push({
        code: "REINSTATEMENT_NOT_APPLICABLE",
        field: "requestedTargetStep",
        principle: "graduated-sanctions",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Cannot reinstate from non-sanctioned step "${input.currentStep}".`,
      });
    }
    if (input.remediationVerified !== true || !input.remediationEvidenceRef?.trim()) {
      violations.push({
        code: "REINSTATEMENT_UNVERIFIED_REMEDIATION",
        field: "remediationVerified",
        principle: "graduated-sanctions",
        source: OSTROM_CONTRACTS_SCHEMA,
        message:
          "Reinstatement requires verified remediation (remediationVerified=true) and non-empty remediationEvidenceRef.",
      });
    }
    const lastMs = parseIsoMs(input.lastSanctionAt);
    const requiredCooldown = COOLDOWN_MIN_MS_BY_STEP[input.currentStep];
    if (requiredCooldown > 0) {
      if (lastMs === null || evaluatedMs === null) {
        violations.push({
          code: "REINSTATEMENT_COOLDOWN_NOT_ELAPSED",
          field: "lastSanctionAt",
          principle: "graduated-sanctions",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: "Missing lastSanctionAt timestamp prevents verifying cooldown elapsed.",
        });
      } else if (evaluatedMs - lastMs < requiredCooldown) {
        violations.push({
          code: "REINSTATEMENT_COOLDOWN_NOT_ELAPSED",
          field: "lastSanctionAt",
          principle: "graduated-sanctions",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: `Cooldown elapsed (${evaluatedMs - lastMs} ms) is below required minimum (${requiredCooldown} ms) for "${input.currentStep}".`,
        });
      }
    }
    proposedStep = "reinstatement";
  } else {
    // Sanction escalation path
    if (input.offense.criticalSecurityBypass === true) {
      if (input.offense.severity !== "critical-security") {
        violations.push({
          code: "INVALID_CRITICAL_BYPASS_SEVERITY",
          field: "offense.criticalSecurityBypass",
          principle: "graduated-sanctions",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: "criticalSecurityBypass is allowed only for severity=\"critical-security\".",
        });
      } else if (!input.offense.criticalSecurityBypassReason?.trim()) {
        violations.push({
          code: "MISSING_CRITICAL_BYPASS_REASON",
          field: "offense.criticalSecurityBypassReason",
          principle: "graduated-sanctions",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: "criticalSecurityBypass requires an explicit non-empty criticalSecurityBypassReason.",
        });
      } else {
        criticalSecurityBypassApplied = true;
      }
    }

    let proportionalRank: number;
    if (input.offense.severity === "informational-stale-queue") {
      // Strictly informational warning / throttle proposal only
      const staleRank =
        staleQueueObservation?.proposedAction === "throttle"
          ? 2
          : staleQueueObservation?.proposedAction === "warning"
            ? 1
            : historyWeight > 0
              ? 2
              : 1;
      proportionalRank = Math.max(currentRank, Math.min(2, staleRank));
    } else if (criticalSecurityBypassApplied) {
      proportionalRank = 5; // revocation allowed with explicit critical-security bypass reason
    } else {
      const scoreTargetRank =
        weightedActiveScore >= 8
          ? 5
          : weightedActiveScore >= 5
            ? 4
            : weightedActiveScore >= 3
              ? 3
              : weightedActiveScore >= 2
                ? 2
                : weightedActiveScore >= 1
                  ? 1
                  : 0;
      const maxJumpPerOffense =
        input.offense.severity === "minor"
          ? 1
          : input.offense.severity === "moderate"
            ? 2
            : input.offense.severity === "major"
              ? 3
              : 4;
      const cappedByStep = Math.min(5, currentRank + maxJumpPerOffense);
      proportionalRank = Math.max(currentRank, Math.min(scoreTargetRank, cappedByStep));
    }

    const proportionalStep = stepFromRank(proportionalRank);

    if (input.requestedTargetStep !== undefined) {
      const requestedRank = SANCTION_STEP_RANK[input.requestedTargetStep];
      if (requestedRank > proportionalRank) {
        const isMinorInstantRevocation =
          input.requestedTargetStep === "revocation" &&
          (input.offense.severity === "minor" ||
            input.offense.severity === "moderate" ||
            input.offense.severity === "informational-stale-queue") &&
          currentRank <= 2;
        violations.push({
          code: isMinorInstantRevocation
            ? "MINOR_OFFENSE_INSTANT_REVOCATION_BLOCKED"
            : "DISPROPORTIONATE_SANCTION_JUMP_BLOCKED",
          field: "requestedTargetStep",
          principle: "graduated-sanctions",
          source: OSTROM_CONTRACTS_SCHEMA,
          message: `Requested step "${input.requestedTargetStep}" exceeds proportional ladder ceiling "${proportionalStep}" (score=${weightedActiveScore}, severity=${input.offense.severity}).`,
        });
      }
      proposedStep = input.requestedTargetStep;
    } else {
      proposedStep = proportionalStep;
    }
  }

  const ok = violations.length === 0;
  const requiresOwner =
    proposedStep === "temporary-suspension" ||
    proposedStep === "revocation" ||
    (input.requestedTargetStep === "reinstatement" &&
      (input.currentStep === "temporary-suspension" || input.currentStep === "revocation"));

  const decision: GraduatedSanctionReceipt["decision"] = !ok
    ? "sanction-blocked"
    : input.requestedTargetStep === "reinstatement"
      ? "reinstatement-proposed"
      : "sanction-proposed";

  const payloadWithoutDigest = {
    ok,
    schema: OSTROM_CONTRACTS_SCHEMA,
    principle: "graduated-sanctions" as const,
    principleNumber: 5 as const,
    decision,
    subjectRoleKey: input.subjectRoleKey,
    businessId: input.businessId,
    currentStep: input.currentStep,
    proposedStep,
    requestedTargetStep: input.requestedTargetStep ?? null,
    weightedActiveScore,
    activeOffenseCount,
    decayedOffenseIds,
    criticalSecurityBypassApplied,
    staleQueueObservation,
    nonMonetaryInvariant: true as const,
    wellbecomingSeparated: true as const,
    enactedInFleetEdn: false as const,
    requiresOwner,
    violations,
    ...AUTHORITY_INVARIANTS,
  };

  return {
    ...payloadWithoutDigest,
    receiptDigest: sha256Canonical(payloadWithoutDigest),
  };
}

// ---------------------------------------------------------------------------
// Principle #6: conflict-resolution (紛争解決メカニズム)
// ---------------------------------------------------------------------------

export const DISPUTE_STATES = [
  "filed",
  "triaged",
  "mediation",
  "determination-proposed",
  "appealed",
  "closed-resolved",
  "closed-unresolved",
] as const;
export type DisputeState = (typeof DISPUTE_STATES)[number];

export const DISPUTE_TRANSITIONS: Readonly<Record<DisputeState, readonly DisputeState[]>> = {
  filed: ["triaged", "closed-unresolved"],
  triaged: ["mediation", "determination-proposed", "closed-unresolved"],
  mediation: ["determination-proposed", "closed-resolved", "closed-unresolved"],
  "determination-proposed": ["appealed", "closed-resolved", "closed-unresolved"],
  appealed: ["mediation", "determination-proposed", "closed-resolved", "closed-unresolved"],
  "closed-resolved": [],
  "closed-unresolved": [],
};

export const DISPUTE_CONFLICT_PATTERNS = [
  "sales-vs-financial-chief",
  "ad-placement-vs-ad-audience",
  "marketer-vs-trust-safety",
  "contested-blocked-hold",
  "contested-ceiling-narrowing",
] as const;
export type DisputeConflictPattern = (typeof DISPUTE_CONFLICT_PATTERNS)[number];

/** Canonical conflict pairs referenced directly from PR #28 & `businesses.edn`. */
export const CANONICAL_CONFLICT_PAIR_CATALOG: Readonly<
  Record<
    DisputeConflictPattern,
    {
      readonly partyRoles: readonly string[];
      readonly exampleBusinesses: readonly string[];
      readonly sourceRef: string;
    }
  >
> = {
  "sales-vs-financial-chief": {
    partyRoles: ["sales", "financial-chief"],
    exampleBusinesses: [
      "club-shinshi",
      "cloud-itonami",
      "cloud-murakumo",
      "net-kotobase",
      "nexus-x402",
    ],
    sourceRef: "PR #28 audit2Ostrom8 (#6) + businesses.edn",
  },
  "ad-placement-vs-ad-audience": {
    partyRoles: ["ad-placement", "ad-audience"],
    exampleBusinesses: ["cloud-murakumo"],
    sourceRef: "PR #28 audit2Ostrom8 (#6) + businesses.edn",
  },
  "marketer-vs-trust-safety": {
    partyRoles: ["marketer", "trust-safety"],
    exampleBusinesses: ["oppai-fans"],
    sourceRef: "PR #28 audit2Ostrom8 (#6) + businesses.edn",
  },
  "contested-blocked-hold": {
    partyRoles: ["role", "fleet/authority"],
    exampleBusinesses: ["dougaka", "hyakka"],
    sourceRef: "PR #28 audit2Ostrom8 (#6) + fleet.edn (:cross-business / :blocked)",
  },
  "contested-ceiling-narrowing": {
    partyRoles: ["role", "fleet/capability-ceiling"],
    exampleBusinesses: ["club-shinshi"],
    sourceRef: "PR #28 audit2Ostrom8 (#6) + src/awai/registry.cljk ceiling-narrowings",
  },
};

export interface DisputeCaseInput {
  readonly caseId: string;
  readonly businessId: string;
  readonly targetBusinessId?: string;
  readonly crossBusinessRequested?: boolean;
  readonly conflictPattern: DisputeConflictPattern;
  readonly contestedRef: string;
  readonly claimantRoleKey: string;
  readonly respondentRoleKey: string;
  readonly relatedPartyRoleKeys?: readonly string[];
  readonly mediatorRoleKey?: string;
  readonly adjudicatorRoleKey?: string;
  readonly state: DisputeState;
  readonly nextState: DisputeState;
  readonly filedAt: string;
  readonly determinationProposedAt?: string;
  readonly appealedAt?: string;
  readonly appealWindowMs?: number;
  readonly appealReason?: string;
  readonly mediationSummary?: string;
  readonly proposedDetermination?: string;
  readonly resolutionOutcome?: string;
  readonly priorAuditTrailDigests?: readonly string[];
  readonly authorityFlags?: AuthorityFlagsInput;
}

export interface DisputeTransitionReceipt {
  readonly ok: boolean;
  readonly schema: typeof OSTROM_CONTRACTS_SCHEMA;
  readonly principle: "conflict-resolution";
  readonly principleNumber: 6;
  readonly decision: "dispute-transition-accepted" | "dispute-transition-blocked";
  readonly caseId: string;
  readonly businessId: string;
  readonly conflictPattern: DisputeConflictPattern;
  readonly contestedRef: string;
  readonly fromState: DisputeState;
  readonly toState: DisputeState;
  readonly recusedPartySet: readonly string[];
  readonly appealWindowMs: number;
  readonly appealWindowStatus: "not-applicable" | "within-window" | "expired" | "missing-or-invalid";
  readonly auditTrailDepth: number;
  readonly auditTrailDigest: string;
  readonly requiresOwner: boolean;
  readonly violations: readonly ContractViolation[];
  readonly proposalOnly: true;
  readonly grantsAuthority: false;
  readonly dataEqualsAuthority: false;
  readonly receiptDigest: string;
}

const FLEET_SYSTEM_RESPONDENTS = new Set(["fleet/authority", "fleet/capability-ceiling"]);

/**
 * Deterministic fail-closed transition evaluator for Ostrom #6 `conflict-resolution`
 * (`DisputeCase` lifecycle with strict recusal and bounded appeal window).
 */
export function evaluateDisputeTransition(input: DisputeCaseInput): DisputeTransitionReceipt {
  const violations: ContractViolation[] = [];

  checkAuthorityFlags(input.authorityFlags, violations);
  checkCrossBusiness(input.businessId, input.targetBusinessId, input.crossBusinessRequested, violations);

  if (!input.caseId.trim()) {
    violations.push({
      code: "MISSING_CASE_ID",
      field: "caseId",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "caseId must be non-empty.",
    });
  }
  if (!input.contestedRef.trim()) {
    violations.push({
      code: "MISSING_CONTESTED_REF",
      field: "contestedRef",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "contestedRef must be non-empty.",
    });
  }
  if (!input.claimantRoleKey.trim() || !input.respondentRoleKey.trim()) {
    violations.push({
      code: "MISSING_DISPUTE_PARTY",
      field: "claimantRoleKey/respondentRoleKey",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "Both claimantRoleKey and respondentRoleKey must be non-empty.",
    });
  } else if (input.claimantRoleKey === input.respondentRoleKey) {
    violations.push({
      code: "SELF_DISPUTE_INVALID",
      field: "respondentRoleKey",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: "claimantRoleKey and respondentRoleKey must be distinct parties.",
    });
  }

  for (const [field, roleKey] of [
    ["claimantRoleKey", input.claimantRoleKey],
    ["respondentRoleKey", input.respondentRoleKey],
    ["mediatorRoleKey", input.mediatorRoleKey],
    ["adjudicatorRoleKey", input.adjudicatorRoleKey],
    ...(input.relatedPartyRoleKeys ?? []).map((r, i) => [`relatedPartyRoleKeys[${i}]`, r] as const),
  ] as const) {
    if (!roleKey) continue;
    if (FLEET_SYSTEM_RESPONDENTS.has(roleKey)) continue;
    const roleBiz = extractRoleBusiness(roleKey);
    if (roleBiz !== null && roleBiz !== input.businessId) {
      violations.push({
        code: "CROSS_BUSINESS_ESCALATION_BLOCKED",
        field,
        principle: "conflict-resolution",
        source: "fleet.edn (:cross-business :blocked)",
        message: `Role "${roleKey}" in "${field}" belongs to "${roleBiz}", not "${input.businessId}".`,
      });
    }
  }

  scanTextFieldsForSecrets(
    [
      ["contestedRef", input.contestedRef],
      ["appealReason", input.appealReason],
      ["mediationSummary", input.mediationSummary],
      ["proposedDetermination", input.proposedDetermination],
      ["resolutionOutcome", input.resolutionOutcome],
    ],
    violations,
  );

  if (parseIsoMs(input.filedAt) === null) {
    violations.push({
      code: "INVALID_FILED_AT",
      field: "filedAt",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `Invalid filedAt ISO timestamp "${input.filedAt}".`,
    });
  }

  const allowedNext = DISPUTE_TRANSITIONS[input.state] ?? [];
  if (!allowedNext.includes(input.nextState)) {
    violations.push({
      code: "INVALID_STATE_TRANSITION",
      field: "nextState",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `Dispute transition "${input.state}" -> "${input.nextState}" is not permitted.`,
    });
  }

  // Strict recusal set: claimant, respondent, and any explicitly related party
  const recusedPartySet = [
    ...new Set(
      [input.claimantRoleKey, input.respondentRoleKey, ...(input.relatedPartyRoleKeys ?? [])].filter(
        (r) => r.trim().length > 0,
      ),
    ),
  ].sort();
  const recusedSet = new Set(recusedPartySet);

  const needsMediator = input.nextState === "mediation";
  const needsAdjudicator =
    input.nextState === "determination-proposed" ||
    input.nextState === "closed-resolved" ||
    input.nextState === "closed-unresolved";

  if (needsMediator) {
    const mediator = input.mediatorRoleKey?.trim() ?? "";
    if (!mediator) {
      violations.push({
        code: "MISSING_MEDIATOR",
        field: "mediatorRoleKey",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: "Transition to mediation requires a non-empty neutral mediatorRoleKey.",
      });
    } else if (recusedSet.has(mediator)) {
      violations.push({
        code: "CONFLICTED_PARTY_RECUSAL_VIOLATION",
        field: "mediatorRoleKey",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Conflicted party "${mediator}" cannot act as mediator (strict recusal).`,
      });
    }
  }

  if (needsAdjudicator) {
    const adjudicator = input.adjudicatorRoleKey?.trim() ?? "";
    if (!adjudicator) {
      violations.push({
        code: "MISSING_ADJUDICATOR",
        field: "adjudicatorRoleKey",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Transition to "${input.nextState}" requires a non-empty neutral adjudicatorRoleKey.`,
      });
    } else if (recusedSet.has(adjudicator)) {
      violations.push({
        code: "CONFLICTED_PARTY_RECUSAL_VIOLATION",
        field: "adjudicatorRoleKey",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Conflicted party "${adjudicator}" cannot self-adjudicate (strict recusal).`,
      });
    }
  }

  // Bounded appeal window validation
  const appealWindowMs = input.appealWindowMs ?? DEFAULT_APPEAL_WINDOW_MS;
  if (!Number.isFinite(appealWindowMs) || appealWindowMs <= 0) {
    violations.push({
      code: "INVALID_APPEAL_WINDOW",
      field: "appealWindowMs",
      principle: "conflict-resolution",
      source: OSTROM_CONTRACTS_SCHEMA,
      message: `appealWindowMs (${String(appealWindowMs)}) must be finite and > 0.`,
    });
  }

  let appealWindowStatus: DisputeTransitionReceipt["appealWindowStatus"] = "not-applicable";
  if (input.nextState === "appealed") {
    if (!input.appealReason?.trim()) {
      violations.push({
        code: "MISSING_APPEAL_REASON",
        field: "appealReason",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: "Transition to appealed requires an explicit appealReason.",
      });
    }
    const detMs = parseIsoMs(input.determinationProposedAt);
    const appMs = parseIsoMs(input.appealedAt);
    if (detMs === null || appMs === null) {
      appealWindowStatus = "missing-or-invalid";
      violations.push({
        code: "APPEAL_WINDOW_MISSING_TIMESTAMP",
        field: "determinationProposedAt/appealedAt",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: "Appeal requires valid determinationProposedAt and appealedAt ISO timestamps.",
      });
    } else if (appMs < detMs) {
      appealWindowStatus = "missing-or-invalid";
      violations.push({
        code: "INVALID_CHRONOLOGY",
        field: "appealedAt",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: "appealedAt cannot precede determinationProposedAt.",
      });
    } else if (appMs - detMs > appealWindowMs) {
      appealWindowStatus = "expired";
      violations.push({
        code: "APPEAL_WINDOW_EXPIRED",
        field: "appealedAt",
        principle: "conflict-resolution",
        source: OSTROM_CONTRACTS_SCHEMA,
        message: `Appeal elapsed (${appMs - detMs} ms) exceeds bounded window (${appealWindowMs} ms).`,
      });
    } else {
      appealWindowStatus = "within-window";
    }
  }

  const priorDigests = [...(input.priorAuditTrailDigests ?? [])];
  const auditTrailDigest = sha256Canonical({
    caseId: input.caseId,
    priorDigests,
    fromState: input.state,
    toState: input.nextState,
    conflictPattern: input.conflictPattern,
    contestedRef: input.contestedRef,
    adjudicatorRoleKey: input.adjudicatorRoleKey ?? null,
    mediatorRoleKey: input.mediatorRoleKey ?? null,
    appealWindowStatus,
    filedAt: input.filedAt,
    determinationProposedAt: input.determinationProposedAt ?? null,
    appealedAt: input.appealedAt ?? null,
  });

  const requiresOwner =
    input.nextState === "determination-proposed" ||
    input.nextState === "appealed" ||
    input.nextState === "closed-resolved" ||
    input.nextState === "closed-unresolved";

  const ok = violations.length === 0;
  const payloadWithoutDigest = {
    ok,
    schema: OSTROM_CONTRACTS_SCHEMA,
    principle: "conflict-resolution" as const,
    principleNumber: 6 as const,
    decision: ok ? ("dispute-transition-accepted" as const) : ("dispute-transition-blocked" as const),
    caseId: input.caseId,
    businessId: input.businessId,
    conflictPattern: input.conflictPattern,
    contestedRef: input.contestedRef,
    fromState: input.state,
    toState: input.nextState,
    recusedPartySet,
    appealWindowMs,
    appealWindowStatus,
    auditTrailDepth: priorDigests.length + 1,
    auditTrailDigest,
    requiresOwner,
    violations,
    ...AUTHORITY_INVARIANTS,
  };

  return {
    ...payloadWithoutDigest,
    receiptDigest: sha256Canonical(payloadWithoutDigest),
  };
}

// ---------------------------------------------------------------------------
// Re-Audit Helper: evaluateOstrom8PostContract (G10 Honesty Separation)
// ---------------------------------------------------------------------------

export type OsdkContractLayerStatus =
  | "contract-defined-in-osdk"
  | "not-added-in-wave7b";

export type LiveEnactmentLayerStatus =
  | "enacted-in-edn-and-journal"
  | "partial-edn-without-live-journal"
  | "not-enacted-0-live-records"
  | "existing-repo-baseline";

export interface OstromPostContractPrincipleRow {
  readonly principleNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly principleId: OstromPrincipleId;
  readonly labelJa: string;
  readonly pr28Status: OstromCoverageStatus;
  readonly osdkContractStatus: OsdkContractLayerStatus;
  readonly liveEnactmentStatus: LiveEnactmentLayerStatus;
  readonly liveJournalRecords: number;
  readonly contractEntrypoint: string | null;
  readonly honestRemainingGap: string;
}

export interface Ostrom8PostContractReport {
  readonly ok: boolean;
  readonly schema: typeof OSTROM_CONTRACTS_SCHEMA;
  readonly repo: typeof REPO_FULL_NAME;
  readonly issue: typeof OSTROM_CONTRACTS_ISSUE;
  readonly parentIssue: typeof OSTROM_CONTRACTS_PARENT_ISSUE;
  readonly ledger: typeof OSTROM_CONTRACTS_LEDGER;
  readonly botItem: typeof OSTROM_CONTRACTS_BOT_ITEM;
  readonly handanScope: typeof OSTROM_CONTRACTS_HANDAN_SCOPE;
  readonly expectedPr28AuditDigest: string;
  readonly observedPr28AuditDigest: string;
  readonly baselineDigestMatched: boolean;
  readonly authorityInvariants: typeof AUTHORITY_INVARIANTS;
  readonly referencedAdrs: readonly string[];
  readonly summary: {
    readonly pr28StatusCounts: Readonly<Record<OstromCoverageStatus, number>>;
    readonly osdkContractDefinedCount: number;
    readonly osdkContractDefinedIds: readonly MissingOstromPrincipleId[];
    readonly liveEnactedNewContractsCount: number;
    readonly liveJournalCurrentEntries: number;
    readonly liveJournalProposalsEntries: number;
    readonly liveJournalRunsExists: boolean;
    readonly liveOverallHonestCounts: Readonly<Record<OstromCoverageStatus, number>>;
  };
  readonly principles: readonly OstromPostContractPrincipleRow[];
  readonly violations: readonly ContractViolation[];
  readonly postContractAuditDigest: string;
}

/**
 * Deterministic post-Wave-7b Ostrom 8 re-audit anchored to PR #28's exact
 * `auditDigest` (`c752eb71c856603129e1baedeec72570ec8c19bcd002dfe9b2e5dc6ce08a17ac`).
 *
 * Strictly separates `"contract-defined-in-osdk"` (Wave 7b #3/#5/#6 pure TS
 * contracts) from `"live-enacted-in-edn-and-journal"` (which remains honestly
 * 0 live records until EDN schemas + journal observations are committed).
 */
export function evaluateOstrom8PostContract(
  repoRoot: string = join(import.meta.dirname, ".."),
  expectedPr28AuditDigest: string = PR28_AUDIT_DIGEST,
  precomputedAudit?: ImplicitContractAuditReport,
): Ostrom8PostContractReport {
  const violations: ContractViolation[] = [];
  const audit = precomputedAudit ?? runImplicitContractAudit(repoRoot);
  const baselineDigestMatched = audit.auditDigest === expectedPr28AuditDigest;

  if (!baselineDigestMatched) {
    violations.push({
      code: "PR28_BASELINE_DIGEST_MISMATCH",
      field: "expectedPr28AuditDigest",
      principle: "shared-invariant",
      source: "docs/evidence/implicit-contract-audit-20270102.json",
      message: `Observed auditDigest "${audit.auditDigest}" does not match expected PR #28 digest "${expectedPr28AuditDigest}".`,
    });
  }

  const sig = audit.observableSignals;
  const contractMeta: Readonly<
    Partial<
      Record<
        MissingOstromPrincipleId,
        { readonly entrypoint: string; readonly hasEdn: boolean; readonly liveCount: number; readonly gap: string }
      >
    >
  > = {
    "collective-choice": {
      entrypoint: "evaluateCollectiveChoiceTransition",
      hasEdn: sig.hasCollectiveChoiceRuleInEdn,
      liveCount: sig.journalProposalsEntries,
      gap:
        sig.hasCollectiveChoiceRuleInEdn && sig.journalProposalsEntries > 0
          ? "Live enacted."
          : `EDN collective-choice schema=${String(sig.hasCollectiveChoiceRuleInEdn)}; journal/proposals.edn entries=${sig.journalProposalsEntries}. Contract exists only in osdk/ (requires owner enactment outside OSDK).`,
    },
    "graduated-sanctions": {
      entrypoint: "evaluateGraduatedSanction",
      hasEdn: sig.hasGraduatedSanctionLadderInEdn,
      liveCount: sig.journalCurrentEntries,
      gap:
        sig.hasGraduatedSanctionLadderInEdn && sig.journalCurrentEntries > 0
          ? "Live enacted."
          : `EDN sanction ladder=${String(sig.hasGraduatedSanctionLadderInEdn)}; journal/current.edn entries=${sig.journalCurrentEntries}. fleet.edn :queued-grace-ms (${FLEET_QUEUED_GRACE_MS} ms) remains report-only.`,
    },
    "conflict-resolution": {
      entrypoint: "evaluateDisputeTransition",
      hasEdn: sig.hasConflictResolutionVenueInEdn,
      liveCount: sig.journalCurrentEntries,
      gap:
        sig.hasConflictResolutionVenueInEdn && sig.journalCurrentEntries > 0
          ? "Live enacted."
          : `EDN dispute-resolution venue=${String(sig.hasConflictResolutionVenueInEdn)}; journal/current.edn entries=${sig.journalCurrentEntries}. Contract exists only in osdk/.`,
    },
  };

  let osdkContractDefinedCount = 0;
  let liveEnactedNewContractsCount = 0;

  const principles: readonly OstromPostContractPrincipleRow[] = audit.audit2Ostrom8.principles.map(
    (p) => {
      const meta = contractMeta[p.principleId as MissingOstromPrincipleId];
      if (meta) {
        osdkContractDefinedCount += 1;
        const liveStatus: LiveEnactmentLayerStatus =
          meta.hasEdn && meta.liveCount > 0
            ? "enacted-in-edn-and-journal"
            : meta.hasEdn
              ? "partial-edn-without-live-journal"
              : "not-enacted-0-live-records";
        if (liveStatus === "enacted-in-edn-and-journal") liveEnactedNewContractsCount += 1;
        return {
          principleNumber: p.principleNumber,
          principleId: p.principleId,
          labelJa: p.labelJa,
          pr28Status: p.status,
          osdkContractStatus: "contract-defined-in-osdk" as const,
          liveEnactmentStatus: liveStatus,
          liveJournalRecords: meta.liveCount,
          contractEntrypoint: meta.entrypoint,
          honestRemainingGap: meta.gap,
        };
      }

      return {
        principleNumber: p.principleNumber,
        principleId: p.principleId,
        labelJa: p.labelJa,
        pr28Status: p.status,
        osdkContractStatus: "not-added-in-wave7b" as const,
        liveEnactmentStatus: "existing-repo-baseline" as const,
        liveJournalRecords: p.principleId === "monitoring" ? sig.journalCurrentEntries : 0,
        contractEntrypoint: null,
        honestRemainingGap: p.exactGaps.join(" / ") || "none",
      };
    },
  );

  const reportWithoutDigest = {
    ok: violations.length === 0,
    schema: OSTROM_CONTRACTS_SCHEMA,
    repo: REPO_FULL_NAME,
    issue: OSTROM_CONTRACTS_ISSUE,
    parentIssue: OSTROM_CONTRACTS_PARENT_ISSUE,
    ledger: OSTROM_CONTRACTS_LEDGER,
    botItem: OSTROM_CONTRACTS_BOT_ITEM,
    handanScope: OSTROM_CONTRACTS_HANDAN_SCOPE,
    expectedPr28AuditDigest,
    observedPr28AuditDigest: audit.auditDigest,
    baselineDigestMatched,
    authorityInvariants: AUTHORITY_INVARIANTS,
    referencedAdrs: [
      GREEN_CROSS_ADR,
      CREDENTIAL_CARDS_ADR,
      REFERRAL_BOUNTY_ADR,
      LOCK_IN_ADR,
      NO_RANKING_ADR,
    ],
    summary: {
      pr28StatusCounts: audit.audit2Ostrom8.statusCounts,
      osdkContractDefinedCount,
      osdkContractDefinedIds: MISSING_3_OSTROM_IDS,
      liveEnactedNewContractsCount,
      liveJournalCurrentEntries: sig.journalCurrentEntries,
      liveJournalProposalsEntries: sig.journalProposalsEntries,
      liveJournalRunsExists: sig.journalRunsExists,
      // G10 honesty: live status counts remain strictly equal to observed repo baseline
      liveOverallHonestCounts: audit.audit2Ostrom8.statusCounts,
    },
    principles,
    violations,
  };

  return {
    ...reportWithoutDigest,
    postContractAuditDigest: sha256Canonical(reportWithoutDigest),
  };
}
