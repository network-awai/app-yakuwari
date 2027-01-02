/**
 * Reproducible Wave 7b evidence generator for Ostrom Missing 3 Principles
 * OSDK contracts (`AWAI-5225`, parent `AWAI-5219`, Bot Item `1959`).
 *
 * Usage (from repo root):
 *   node osdk/generate-ostrom3-evidence.mts
 *
 * Writes `docs/evidence/ostrom3-osdk-contracts-20270102.json` deterministically.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CANONICAL_CONFLICT_PAIR_CATALOG,
  FLEET_QUEUED_GRACE_MS,
  OSTROM_CONTRACTS_BOT_ITEM,
  OSTROM_CONTRACTS_HANDAN_SCOPE,
  OSTROM_CONTRACTS_ISSUE,
  OSTROM_CONTRACTS_LEDGER,
  OSTROM_CONTRACTS_PARENT_ISSUE,
  PR28_AUDIT_DIGEST,
  evaluateCollectiveChoiceTransition,
  evaluateDisputeTransition,
  evaluateGraduatedSanction,
  evaluateOstrom8PostContract,
} from "./ostrom-governance-contracts.mts";

const repoRoot = join(import.meta.dirname, "..");

const sampleCollectiveChoiceAccepted = evaluateCollectiveChoiceTransition({
  proposalId: "prop-club-shinshi-publish-split-001",
  businessId: "club-shinshi",
  targetRuleRef: "yakuwari/club-shinshi.edn:content.publish",
  proposerRoleKey: "club-shinshi/producer",
  summary: "Split ADR-2608291800 self-labelled fiction publish from corporate outward content.publish.",
  affectedRoleKeys: [
    "club-shinshi/cast-member",
    "club-shinshi/director",
    "club-shinshi/producer",
    "club-shinshi/kaizen-analyst",
  ],
  eligibleRolePool: [
    "club-shinshi/cast-member",
    "club-shinshi/designer",
    "club-shinshi/director",
    "club-shinshi/engineer",
    "club-shinshi/kaizen-analyst",
    "club-shinshi/producer",
    "club-shinshi/sales",
  ],
  deliberationNotes: ["Reviewed ceiling-narrowings impact with fleet ceiling owners."],
  dissentNotes: ["Keep outward corporate publish strictly :voice-required."],
  votes: [
    { voterRoleKey: "club-shinshi/producer", vote: "approve", castAt: "2027-01-02T01:00:00Z" },
    { voterRoleKey: "club-shinshi/director", vote: "approve", castAt: "2027-01-02T01:10:00Z" },
    { voterRoleKey: "club-shinshi/cast-member", vote: "approve", castAt: "2027-01-02T01:20:00Z" },
    {
      voterRoleKey: "club-shinshi/kaizen-analyst",
      vote: "reject",
      dissentNote: "Wait for live journal narrowing receipts first.",
      castAt: "2027-01-02T01:30:00Z",
    },
    { voterRoleKey: "club-shinshi/sales", vote: "approve", castAt: "2027-01-02T01:40:00Z" },
  ],
  state: "quorum-check",
  nextState: "ratified-proposal",
});

const sampleCollectiveChoiceSelfRatifyBlocked = evaluateCollectiveChoiceTransition({
  proposalId: "prop-solo-self-ratify-blocked",
  businessId: "club-shinshi",
  targetRuleRef: "yakuwari/club-shinshi.edn:content.publish",
  proposerRoleKey: "club-shinshi/producer",
  summary: "Negative control: solo proposer attempts self-ratification.",
  affectedRoleKeys: ["club-shinshi/producer"],
  votes: [
    { voterRoleKey: "club-shinshi/producer", vote: "approve", castAt: "2027-01-02T01:00:00Z" },
  ],
  state: "quorum-check",
  nextState: "ratified-proposal",
});

const sampleSanctionStaleQueueWarning = evaluateGraduatedSanction({
  subjectRoleKey: "cloud-itonami/engineer",
  businessId: "cloud-itonami",
  currentStep: "none",
  offense: {
    offenseId: "off-stale-queue-001",
    severity: "informational-stale-queue",
    category: "stale-queued-run",
    occurredAt: "2027-01-02T02:00:00Z",
    summary: "Run queued at fleet.edn queued-grace-ms (900000 ms) threshold.",
  },
  queuedAgeMs: FLEET_QUEUED_GRACE_MS,
  history: [],
  evaluatedAt: "2027-01-02T02:15:00Z",
});

const sampleSanctionMinorInstantRevocationBlocked = evaluateGraduatedSanction({
  subjectRoleKey: "club-shinshi/marketer",
  businessId: "club-shinshi",
  currentStep: "none",
  requestedTargetStep: "revocation",
  offense: {
    offenseId: "off-minor-instant-rev-001",
    severity: "minor",
    category: "policy-format-drift",
    occurredAt: "2027-01-02T02:00:00Z",
    summary: "Negative control: first minor offense attempts instant revocation.",
  },
  history: [],
  evaluatedAt: "2027-01-02T02:15:00Z",
});

const sampleSanctionWellbecomingRejected = evaluateGraduatedSanction({
  subjectRoleKey: "app-aozora/supporter",
  businessId: "app-aozora",
  currentStep: "none",
  offense: {
    offenseId: "off-g8-wellbecoming-001",
    severity: "minor",
    category: "g8-wellbecoming-slowdown",
    occurredAt: "2027-01-02T02:00:00Z",
    summary: "Negative control: human wellbecoming slowdown submitted as sanction.",
  },
  isHumanWellbecomingSlowdown: true,
  history: [],
  evaluatedAt: "2027-01-02T02:15:00Z",
});

const sampleDisputeSalesFinAppealed = evaluateDisputeTransition({
  caseId: "disp-sales-vs-fin-001",
  businessId: "club-shinshi",
  conflictPattern: "sales-vs-financial-chief",
  contestedRef: "club-shinshi pricing exception request for named prospect",
  claimantRoleKey: "club-shinshi/sales",
  respondentRoleKey: "club-shinshi/financial-chief",
  relatedPartyRoleKeys: ["club-shinshi/producer"],
  mediatorRoleKey: "club-shinshi/kaizen-analyst",
  adjudicatorRoleKey: "club-shinshi/director",
  state: "determination-proposed",
  nextState: "appealed",
  filedAt: "2027-01-02T01:00:00Z",
  determinationProposedAt: "2027-01-02T04:00:00Z",
  appealedAt: "2027-01-04T04:00:00Z",
  appealReason: "New cost benchmark submitted inside 7-day appeal window.",
});

const sampleDisputeRecusalBlocked = evaluateDisputeTransition({
  caseId: "disp-recusal-blocked-001",
  businessId: "oppai-fans",
  conflictPattern: "marketer-vs-trust-safety",
  contestedRef: "oppai-fans campaign targeting boundary",
  claimantRoleKey: "oppai-fans/marketer",
  respondentRoleKey: "oppai-fans/trust-safety",
  adjudicatorRoleKey: "oppai-fans/marketer",
  state: "triaged",
  nextState: "determination-proposed",
  filedAt: "2027-01-02T01:00:00Z",
});

const postContractReport = evaluateOstrom8PostContract(repoRoot, PR28_AUDIT_DIGEST);

const receipt = {
  receiptDate: "2027-01-02",
  wave: "7b",
  issue: OSTROM_CONTRACTS_ISSUE,
  parentIssue: OSTROM_CONTRACTS_PARENT_ISSUE,
  ledger: OSTROM_CONTRACTS_LEDGER,
  botItem: OSTROM_CONTRACTS_BOT_ITEM,
  handanScope: OSTROM_CONTRACTS_HANDAN_SCOPE,
  baseCommit: "da6c0ca6166c1ac5b100e86553928bfa0b2d9c0e",
  pr28Reference: {
    prNumber: 28,
    evidenceFile: "docs/evidence/implicit-contract-audit-20270102.json",
    auditDigest: PR28_AUDIT_DIGEST,
  },
  canonicalConflictPairCatalog: CANONICAL_CONFLICT_PAIR_CATALOG,
  postContractReport,
  referenceEvaluations: [
    {
      caseId: "collective-choice-pos-ratified-proposal",
      polarity: "positive-control",
      receipt: sampleCollectiveChoiceAccepted,
    },
    {
      caseId: "collective-choice-neg-self-ratification",
      polarity: "negative-control",
      receipt: sampleCollectiveChoiceSelfRatifyBlocked,
    },
    {
      caseId: "graduated-sanctions-pos-stale-queue-warning",
      polarity: "positive-control",
      receipt: sampleSanctionStaleQueueWarning,
    },
    {
      caseId: "graduated-sanctions-neg-minor-instant-revocation",
      polarity: "negative-control",
      receipt: sampleSanctionMinorInstantRevocationBlocked,
    },
    {
      caseId: "graduated-sanctions-neg-g8-wellbecoming-slowdown",
      polarity: "negative-control",
      receipt: sampleSanctionWellbecomingRejected,
    },
    {
      caseId: "conflict-resolution-pos-sales-vs-fin-appealed",
      polarity: "positive-control",
      receipt: sampleDisputeSalesFinAppealed,
    },
    {
      caseId: "conflict-resolution-neg-conflicted-self-adjudication",
      polarity: "negative-control",
      receipt: sampleDisputeRecusalBlocked,
    },
  ],
};

const outPath = join(repoRoot, "docs/evidence/ostrom3-osdk-contracts-20270102.json");
writeFileSync(outPath, `${JSON.stringify(receipt, null, 2)}\n`, "utf8");
console.log(
  JSON.stringify(
    {
      outPath,
      baselineDigestMatched: postContractReport.baselineDigestMatched,
      postContractAuditDigest: postContractReport.postContractAuditDigest,
      referenceReceipts: receipt.referenceEvaluations.map((e) => ({
        caseId: e.caseId,
        ok: e.receipt.ok,
        digest: e.receipt.receiptDigest,
      })),
    },
    null,
    2,
  ),
);
