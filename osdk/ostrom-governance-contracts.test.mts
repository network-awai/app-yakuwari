import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CANONICAL_CONFLICT_PAIR_CATALOG,
  DEFAULT_APPEAL_WINDOW_MS,
  DEFAULT_SANCTION_DECAY_WINDOW_MS,
  FLEET_QUEUED_GRACE_MS,
  MISSING_3_OSTROM_IDS,
  OSTROM_CONTRACTS_BOT_ITEM,
  OSTROM_CONTRACTS_HANDAN_SCOPE,
  OSTROM_CONTRACTS_ISSUE,
  OSTROM_CONTRACTS_PARENT_ISSUE,
  OSTROM_CONTRACTS_SCHEMA,
  PR28_AUDIT_DIGEST,
  evaluateCollectiveChoiceTransition,
  evaluateDisputeTransition,
  evaluateGraduatedSanction,
  evaluateOstrom8PostContract,
  type DisputeCaseInput,
  type GraduatedSanctionInput,
  type RuleAmendmentProposalInput,
} from "./ostrom-governance-contracts.mts";

const BASE_AMENDMENT: RuleAmendmentProposalInput = {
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
    {
      voterRoleKey: "club-shinshi/producer",
      vote: "approve",
      rationale: "Reduces Form-vs-Use divergence.",
      castAt: "2027-01-02T01:00:00Z",
    },
    {
      voterRoleKey: "club-shinshi/director",
      vote: "approve",
      rationale: "Preserves fleet ceiling safety.",
      castAt: "2027-01-02T01:10:00Z",
    },
    {
      voterRoleKey: "club-shinshi/cast-member",
      vote: "approve",
      castAt: "2027-01-02T01:20:00Z",
    },
    {
      voterRoleKey: "club-shinshi/kaizen-analyst",
      vote: "reject",
      dissentNote: "Wait for live journal narrowing receipts first.",
      castAt: "2027-01-02T01:30:00Z",
    },
    // Uninvolved role ballot MUST be excluded from quorum and approval counts
    {
      voterRoleKey: "club-shinshi/sales",
      vote: "approve",
      castAt: "2027-01-02T01:40:00Z",
    },
  ],
  state: "quorum-check",
  nextState: "ratified-proposal",
};

const BASE_SANCTION: GraduatedSanctionInput = {
  subjectRoleKey: "club-shinshi/marketer",
  businessId: "club-shinshi",
  currentStep: "none",
  offense: {
    offenseId: "off-001",
    severity: "minor",
    category: "policy-format-drift",
    occurredAt: "2027-01-02T02:00:00Z",
    summary: "Draft omitted required capability tag header.",
  },
  history: [],
  evaluatedAt: "2027-01-02T03:00:00Z",
};

const BASE_DISPUTE: DisputeCaseInput = {
  caseId: "disp-sales-vs-fin-001",
  businessId: "club-shinshi",
  conflictPattern: "sales-vs-financial-chief",
  contestedRef: "club-shinshi pricing exception request for named prospect",
  claimantRoleKey: "club-shinshi/sales",
  respondentRoleKey: "club-shinshi/financial-chief",
  relatedPartyRoleKeys: ["club-shinshi/producer"],
  mediatorRoleKey: "club-shinshi/kaizen-analyst",
  adjudicatorRoleKey: "club-shinshi/director",
  state: "filed",
  nextState: "triaged",
  filedAt: "2027-01-02T01:00:00Z",
};

describe("Wave 7b Ostrom Missing 3 Principles OSDK Contracts (AWAI-5225)", () => {
  describe("Principle #3: collective-choice", () => {
    it("executes full positive lifecycle with uninvolved-role exclusion and dissent preservation", () => {
      const s1 = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        state: "draft",
        nextState: "deliberation",
        votes: [],
      });
      assert.equal(s1.ok, true);
      assert.equal(s1.enactmentStatus, "not-ratified");
      assert.equal(s1.requiresOwner, false);

      const s2 = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        state: "deliberation",
        nextState: "quorum-check",
      });
      assert.equal(s2.ok, true);
      assert.equal(s2.quorum.affectedRoleCount, 4);
      assert.equal(s2.quorum.participatingAffectedCount, 4);
      assert.deepEqual(s2.quorum.excludedUninvolvedVoters, ["club-shinshi/sales"]);
      assert.deepEqual(s2.quorum.excludedUninvolvedPoolRoles, [
        "club-shinshi/designer",
        "club-shinshi/engineer",
        "club-shinshi/sales",
      ]);

      const s3 = evaluateCollectiveChoiceTransition(BASE_AMENDMENT);
      const s3Repeat = evaluateCollectiveChoiceTransition(BASE_AMENDMENT);
      assert.equal(s3.ok, true);
      assert.equal(s3.decision, "transition-accepted");
      assert.equal(s3.receiptDigest, s3Repeat.receiptDigest);
      assert.match(s3.receiptDigest, /^[0-9a-f]{64}$/);
      assert.equal(s3.enactmentStatus, "proposal-only-pending-owner-enactment");
      assert.equal(s3.requiresOwner, true);
      assert.equal(s3.proposalOnly, true);
      assert.equal(s3.grantsAuthority, false);
      assert.equal(s3.dataEqualsAuthority, false);
      assert.equal(s3.quorum.approveCount, 3);
      assert.equal(s3.quorum.rejectCount, 1);
      assert.equal(s3.quorum.nonProposerApproveCount, 2);
      assert.ok(s3.dissentNotes.includes("Keep outward corporate publish strictly :voice-required."));
      assert.ok(
        s3.dissentNotes.some((n) => n.includes("club-shinshi/kaizen-analyst")),
      );

      // Rejected and withdrawn terminal states
      const rej = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        state: "quorum-check",
        nextState: "rejected",
      });
      assert.equal(rej.ok, true);
      const afterTerminal = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        state: "ratified-proposal",
        nextState: "draft",
      });
      assert.equal(afterTerminal.ok, false);
      assert.ok(afterTerminal.violations.some((v) => v.code === "INVALID_STATE_TRANSITION"));
    });

    it("fails closed on self-ratification, insufficient quorum, duplicate ballots, authority tamper, cross-business, and secret leaks", () => {
      // Self-ratification by proposer alone (even if sole affected role)
      const solo = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        affectedRoleKeys: ["club-shinshi/producer"],
        votes: [
          {
            voterRoleKey: "club-shinshi/producer",
            vote: "approve",
            castAt: "2027-01-02T01:00:00Z",
          },
        ],
      });
      assert.equal(solo.ok, false);
      assert.ok(solo.violations.some((v) => v.code === "SELF_RATIFICATION_BLOCKED"));
      assert.ok(solo.violations.some((v) => v.code === "INSUFFICIENT_DISTINCT_APPROVERS"));

      // Insufficient affected-role quorum (only 2/4 = 0.5 < 0.6)
      const lowQuorum = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        votes: [
          {
            voterRoleKey: "club-shinshi/producer",
            vote: "approve",
            castAt: "2027-01-02T01:00:00Z",
          },
          {
            voterRoleKey: "club-shinshi/director",
            vote: "approve",
            castAt: "2027-01-02T01:10:00Z",
          },
          // Uninvolved sales vote MUST NOT rescue quorum
          {
            voterRoleKey: "club-shinshi/sales",
            vote: "approve",
            castAt: "2027-01-02T01:20:00Z",
          },
        ],
      });
      assert.equal(lowQuorum.ok, false);
      assert.ok(lowQuorum.violations.some((v) => v.code === "INSUFFICIENT_AFFECTED_QUORUM"));
      assert.deepEqual(lowQuorum.quorum.excludedUninvolvedVoters, ["club-shinshi/sales"]);

      // Duplicate ballot
      const dup = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        votes: [
          ...BASE_AMENDMENT.votes,
          {
            voterRoleKey: "club-shinshi/director",
            vote: "approve",
            castAt: "2027-01-02T01:50:00Z",
          },
        ],
      });
      assert.equal(dup.ok, false);
      assert.ok(dup.violations.some((v) => v.code === "DUPLICATE_BALLOT"));

      // Authority tamper rejection
      const tampered = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        authorityFlags: { proposalOnly: false, grantsAuthority: true, dataEqualsAuthority: true },
      });
      assert.equal(tampered.ok, false);
      assert.equal(
        tampered.violations.filter((v) => v.code === "AUTHORITY_INVARIANT_TAMPERED").length,
        3,
      );

      // Cross-business escalation block (targetBusinessId + role key)
      const crossBiz = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        targetBusinessId: "app-aozora",
        affectedRoleKeys: [...BASE_AMENDMENT.affectedRoleKeys, "app-aozora/marketer"],
      });
      assert.equal(crossBiz.ok, false);
      assert.ok(crossBiz.violations.some((v) => v.code === "CROSS_BUSINESS_ESCALATION_BLOCKED"));

      // Secret leak block (ADR-0093)
      const secretLeak = evaluateCollectiveChoiceTransition({
        ...BASE_AMENDMENT,
        summary: `leaked ${["ghp", "syntheticTestSecret0000000000"].join("_")}`,
      });
      assert.equal(secretLeak.ok, false);
      assert.ok(secretLeak.violations.some((v) => v.code === "SECRET_MATERIAL_FORBIDDEN"));
    });
  });

  describe("Principle #5: graduated-sanctions", () => {
    it("walks proportional 6-step ladder, applies decay window, links queued-grace-ms, allows critical-security bypass with reason, and reinstates after verified remediation", () => {
      // Step 1: first minor offense -> warning
      const w1 = evaluateGraduatedSanction(BASE_SANCTION);
      const w1Repeat = evaluateGraduatedSanction(BASE_SANCTION);
      assert.equal(w1.ok, true);
      assert.equal(w1.proposedStep, "warning");
      assert.equal(w1.requiresOwner, false);
      assert.equal(w1.enactedInFleetEdn, false);
      assert.equal(w1.receiptDigest, w1Repeat.receiptDigest);

      // Decay window ignores old offenses (> 7 days)
      const decayed = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        history: [
          {
            offenseId: "off-old-major",
            severity: "major",
            category: "policy-format-drift",
            occurredAt: "2026-12-20T00:00:00Z", // > 7d before 2027-01-02T03:00:00Z
            resolved: false,
          },
        ],
        decayWindowMs: DEFAULT_SANCTION_DECAY_WINDOW_MS,
      });
      assert.equal(decayed.ok, true);
      assert.deepEqual(decayed.decayedOffenseIds, ["off-old-major"]);
      assert.equal(decayed.weightedActiveScore, 1);
      assert.equal(decayed.proposedStep, "warning");

      // Step 2: repeat minor offense -> throttle
      const sThrottle = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "warning",
        offense: { ...BASE_SANCTION.offense, offenseId: "off-002" },
        history: [
          {
            offenseId: "off-001",
            severity: "minor",
            category: "policy-format-drift",
            occurredAt: "2027-01-01T12:00:00Z",
            resolved: false,
          },
        ],
      });
      assert.equal(sThrottle.ok, true);
      assert.equal(sThrottle.proposedStep, "throttle");

      // Step 3: moderate repeat -> cooldown
      const sCooldown = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "throttle",
        offense: { ...BASE_SANCTION.offense, offenseId: "off-003", severity: "moderate" },
        history: [
          {
            offenseId: "off-001",
            severity: "minor",
            category: "policy-format-drift",
            occurredAt: "2027-01-01T12:00:00Z",
            resolved: false,
          },
        ],
      });
      assert.equal(sCooldown.ok, true);
      assert.equal(sCooldown.proposedStep, "cooldown");

      // Step 4: major repeat -> temporary-suspension (requiresOwner=true)
      const sSusp = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "cooldown",
        offense: { ...BASE_SANCTION.offense, offenseId: "off-004", severity: "major" },
        history: [
          {
            offenseId: "off-003",
            severity: "moderate",
            category: "policy-format-drift",
            occurredAt: "2027-01-01T12:00:00Z",
            resolved: false,
          },
        ],
      });
      assert.equal(sSusp.ok, true);
      assert.equal(sSusp.proposedStep, "temporary-suspension");
      assert.equal(sSusp.requiresOwner, true);

      // Step 5: critical-security bypass WITH explicit reason -> revocation
      const sRev = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "none",
        requestedTargetStep: "revocation",
        offense: {
          offenseId: "off-crit-001",
          severity: "critical-security",
          category: "credential-exfiltration",
          occurredAt: "2027-01-02T02:30:00Z",
          summary: "Attempted unauthorized secret egress.",
          criticalSecurityBypass: true,
          criticalSecurityBypassReason: "Active credential exposure risk (ADR-0093 / Green-Cross).",
        },
      });
      assert.equal(sRev.ok, true);
      assert.equal(sRev.criticalSecurityBypassApplied, true);
      assert.equal(sRev.proposedStep, "revocation");
      assert.equal(sRev.requiresOwner, true);

      // Step 6: verified reinstatement after cooldown elapsed
      const sReinstate = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "temporary-suspension",
        requestedTargetStep: "reinstatement",
        lastSanctionAt: "2026-12-30T00:00:00Z",
        remediationVerified: true,
        remediationEvidenceRef: "pr://network-awai/app-yakuwari/pull/999",
      });
      assert.equal(sReinstate.ok, true);
      assert.equal(sReinstate.decision, "reinstatement-proposed");
      assert.equal(sReinstate.proposedStep, "reinstatement");
      assert.equal(sReinstate.requiresOwner, true);

      // queued-grace-ms (900000 ms) informational link — never auto-reaps
      const qWarn = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        offense: {
          offenseId: "off-queue-001",
          severity: "informational-stale-queue",
          category: "stale-queued-run",
          occurredAt: "2027-01-02T02:00:00Z",
          summary: "Run queued longer than fleet.edn queued-grace-ms.",
        },
        queuedAgeMs: FLEET_QUEUED_GRACE_MS,
      });
      assert.equal(qWarn.ok, true);
      assert.equal(qWarn.proposedStep, "warning");
      assert.equal(qWarn.staleQueueObservation?.queuedGraceMs, 900_000);
      assert.equal(qWarn.staleQueueObservation?.staleDetected, true);
      assert.equal(qWarn.staleQueueObservation?.informationalOnly, true);
      assert.equal(qWarn.staleQueueObservation?.autoReapPermitted, false);
      assert.equal(qWarn.staleQueueObservation?.proposedAction, "warning");

      const qThrottle = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        offense: {
          offenseId: "off-queue-002",
          severity: "informational-stale-queue",
          category: "stale-queued-run",
          occurredAt: "2027-01-02T02:00:00Z",
          summary: "Run queued longer than 2x queued-grace-ms.",
        },
        queuedAgeMs: FLEET_QUEUED_GRACE_MS * 2,
      });
      assert.equal(qThrottle.ok, true);
      assert.equal(qThrottle.proposedStep, "throttle");
      assert.equal(qThrottle.staleQueueObservation?.proposedAction, "throttle");
    });

    it("fails closed on minor instant revocation, missing bypass reason, G8/wellbecoming slowdown, priced fines, unverified reinstatement, authority tamper, and cross-business", () => {
      // Minor offense instant revocation blocked
      const instantRev = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        requestedTargetStep: "revocation",
      });
      assert.equal(instantRev.ok, false);
      assert.ok(
        instantRev.violations.some((v) => v.code === "MINOR_OFFENSE_INSTANT_REVOCATION_BLOCKED"),
      );

      // Critical-security bypass without explicit reason blocked
      const noReason = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        requestedTargetStep: "revocation",
        offense: {
          offenseId: "off-crit-002",
          severity: "critical-security",
          category: "credential-exfiltration",
          occurredAt: "2027-01-02T02:30:00Z",
          summary: "Missing bypass reason.",
          criticalSecurityBypass: true,
          criticalSecurityBypassReason: "   ",
        },
      });
      assert.equal(noReason.ok, false);
      assert.ok(noReason.violations.some((v) => v.code === "MISSING_CRITICAL_BYPASS_REASON"));

      // G2/G3/G8 wellbecoming slowdown rejected
      const wellbecomingFlag = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        isHumanWellbecomingSlowdown: true,
      });
      assert.equal(wellbecomingFlag.ok, false);
      assert.ok(
        wellbecomingFlag.violations.some((v) => v.code === "WELLBECOMING_NON_PUNITIVE_EXCLUDED"),
      );

      const wellbecomingCat = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        offense: {
          ...BASE_SANCTION.offense,
          category: "g8-wellbecoming-rest-slowdown",
        },
      });
      assert.equal(wellbecomingCat.ok, false);
      assert.ok(
        wellbecomingCat.violations.some((v) => v.code === "WELLBECOMING_NON_PUNITIVE_EXCLUDED"),
      );

      const g8Rank = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        g8ComparativeRankingInput: true,
        couplesToRewardOrCredit: true,
        monetaryFineAmount: 500,
      });
      assert.equal(g8Rank.ok, false);
      assert.ok(g8Rank.violations.some((v) => v.code === "G8_RANKING_EXCLUDED_FROM_SANCTIONS"));
      assert.ok(g8Rank.violations.some((v) => v.code === "WELLBEING_REWARD_COUPLING_FORBIDDEN"));
      assert.ok(g8Rank.violations.some((v) => v.code === "PRICED_FINE_FORBIDDEN"));

      // Unverified reinstatement & cooldown not elapsed
      const badReinstate = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        currentStep: "temporary-suspension",
        requestedTargetStep: "reinstatement",
        lastSanctionAt: "2027-01-02T01:00:00Z", // only 2h < 24h required
        remediationVerified: false,
      });
      assert.equal(badReinstate.ok, false);
      assert.ok(
        badReinstate.violations.some((v) => v.code === "REINSTATEMENT_UNVERIFIED_REMEDIATION"),
      );
      assert.ok(
        badReinstate.violations.some((v) => v.code === "REINSTATEMENT_COOLDOWN_NOT_ELAPSED"),
      );

      // Authority tamper & cross-business escalation
      const badAuthCross = evaluateGraduatedSanction({
        ...BASE_SANCTION,
        targetBusinessId: "hyakka",
        authorityFlags: { grantsAuthority: true },
      });
      assert.equal(badAuthCross.ok, false);
      assert.ok(badAuthCross.violations.some((v) => v.code === "AUTHORITY_INVARIANT_TAMPERED"));
      assert.ok(badAuthCross.violations.some((v) => v.code === "CROSS_BUSINESS_ESCALATION_BLOCKED"));
    });
  });

  describe("Principle #6: conflict-resolution", () => {
    it("covers all canonical PR #28 conflict pairs and completes full appealed lifecycle with chained audit digests", () => {
      // Confirm canonical catalog matches PR #28 conflict pairs
      assert.deepEqual(
        CANONICAL_CONFLICT_PAIR_CATALOG["sales-vs-financial-chief"].partyRoles,
        ["sales", "financial-chief"],
      );
      assert.deepEqual(
        CANONICAL_CONFLICT_PAIR_CATALOG["ad-placement-vs-ad-audience"].partyRoles,
        ["ad-placement", "ad-audience"],
      );
      assert.deepEqual(
        CANONICAL_CONFLICT_PAIR_CATALOG["marketer-vs-trust-safety"].partyRoles,
        ["marketer", "trust-safety"],
      );

      const d1 = evaluateDisputeTransition(BASE_DISPUTE);
      assert.equal(d1.ok, true);
      assert.equal(d1.requiresOwner, false);

      const d2 = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "triaged",
        nextState: "mediation",
        mediationSummary: "Reviewed margin floor vs enterprise prospect timeline.",
        priorAuditTrailDigests: [d1.auditTrailDigest],
      });
      assert.equal(d2.ok, true);
      assert.equal(d2.auditTrailDepth, 2);

      const d3 = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "mediation",
        nextState: "determination-proposed",
        proposedDetermination: "Keep list price floor unless owner approves discount.",
        determinationProposedAt: "2027-01-02T04:00:00Z",
        priorAuditTrailDigests: [d1.auditTrailDigest, d2.auditTrailDigest],
      });
      assert.equal(d3.ok, true);
      assert.equal(d3.requiresOwner, true);
      assert.equal(d3.auditTrailDepth, 3);

      const d4 = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "determination-proposed",
        nextState: "appealed",
        determinationProposedAt: "2027-01-02T04:00:00Z",
        appealedAt: "2027-01-04T04:00:00Z", // 2d <= 7d
        appealWindowMs: DEFAULT_APPEAL_WINDOW_MS,
        appealReason: "New cost benchmark submitted for review.",
        priorAuditTrailDigests: [d1.auditTrailDigest, d2.auditTrailDigest, d3.auditTrailDigest],
      });
      const d4Repeat = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "determination-proposed",
        nextState: "appealed",
        determinationProposedAt: "2027-01-02T04:00:00Z",
        appealedAt: "2027-01-04T04:00:00Z",
        appealWindowMs: DEFAULT_APPEAL_WINDOW_MS,
        appealReason: "New cost benchmark submitted for review.",
        priorAuditTrailDigests: [d1.auditTrailDigest, d2.auditTrailDigest, d3.auditTrailDigest],
      });
      assert.equal(d4.ok, true);
      assert.equal(d4.appealWindowStatus, "within-window");
      assert.equal(d4.receiptDigest, d4Repeat.receiptDigest);

      const d5 = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "appealed",
        nextState: "closed-resolved",
        resolutionOutcome: "Owner ratified floor pricing; case closed.",
        priorAuditTrailDigests: [
          d1.auditTrailDigest,
          d2.auditTrailDigest,
          d3.auditTrailDigest,
          d4.auditTrailDigest,
        ],
      });
      assert.equal(d5.ok, true);
      assert.equal(d5.auditTrailDepth, 5);
      assert.equal(d5.proposalOnly, true);
      assert.equal(d5.grantsAuthority, false);
      assert.equal(d5.dataEqualsAuthority, false);

      // Verify other canonical pairs including fleet system respondent
      const adDispute = evaluateDisputeTransition({
        caseId: "disp-ad-001",
        businessId: "cloud-murakumo",
        conflictPattern: "ad-placement-vs-ad-audience",
        contestedRef: "cloud-murakumo slot density proposal",
        claimantRoleKey: "cloud-murakumo/ad-placement",
        respondentRoleKey: "cloud-murakumo/ad-audience",
        adjudicatorRoleKey: "cloud-murakumo/director",
        state: "triaged",
        nextState: "determination-proposed",
        filedAt: "2027-01-02T01:00:00Z",
      });
      assert.equal(adDispute.ok, true);

      const tsDispute = evaluateDisputeTransition({
        caseId: "disp-ts-001",
        businessId: "oppai-fans",
        conflictPattern: "marketer-vs-trust-safety",
        contestedRef: "oppai-fans campaign targeting boundary",
        claimantRoleKey: "oppai-fans/marketer",
        respondentRoleKey: "oppai-fans/trust-safety",
        adjudicatorRoleKey: "oppai-fans/director",
        state: "triaged",
        nextState: "determination-proposed",
        filedAt: "2027-01-02T01:00:00Z",
      });
      assert.equal(tsDispute.ok, true);

      const ceilingDispute = evaluateDisputeTransition({
        caseId: "disp-ceiling-001",
        businessId: "club-shinshi",
        conflictPattern: "contested-ceiling-narrowing",
        contestedRef: "fleet.edn:content.publish :voice-required vs club-shinshi/cast-member",
        claimantRoleKey: "club-shinshi/cast-member",
        respondentRoleKey: "fleet/capability-ceiling",
        adjudicatorRoleKey: "club-shinshi/director",
        state: "triaged",
        nextState: "determination-proposed",
        filedAt: "2027-01-02T01:00:00Z",
      });
      assert.equal(ceilingDispute.ok, true);
    });

    it("fails closed on conflicted-party self-adjudication, missing/expired appeal window, authority tamper, and cross-business", () => {
      // Claimant self-adjudicating
      const selfAdj = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "triaged",
        nextState: "determination-proposed",
        adjudicatorRoleKey: "club-shinshi/sales",
      });
      assert.equal(selfAdj.ok, false);
      assert.ok(selfAdj.violations.some((v) => v.code === "CONFLICTED_PARTY_RECUSAL_VIOLATION"));

      // Related party acting as mediator
      const relMed = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "triaged",
        nextState: "mediation",
        mediatorRoleKey: "club-shinshi/producer",
      });
      assert.equal(relMed.ok, false);
      assert.ok(relMed.violations.some((v) => v.code === "CONFLICTED_PARTY_RECUSAL_VIOLATION"));

      // Missing appeal timestamps & reason
      const missingAppeal = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "determination-proposed",
        nextState: "appealed",
      });
      assert.equal(missingAppeal.ok, false);
      assert.equal(missingAppeal.appealWindowStatus, "missing-or-invalid");
      assert.ok(missingAppeal.violations.some((v) => v.code === "APPEAL_WINDOW_MISSING_TIMESTAMP"));
      assert.ok(missingAppeal.violations.some((v) => v.code === "MISSING_APPEAL_REASON"));

      // Expired appeal window (10 days > 7 days)
      const expiredAppeal = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        state: "determination-proposed",
        nextState: "appealed",
        determinationProposedAt: "2027-01-02T00:00:00Z",
        appealedAt: "2027-01-12T00:00:01Z",
        appealReason: "Late objection.",
      });
      assert.equal(expiredAppeal.ok, false);
      assert.equal(expiredAppeal.appealWindowStatus, "expired");
      assert.ok(expiredAppeal.violations.some((v) => v.code === "APPEAL_WINDOW_EXPIRED"));

      // Authority tamper & cross-business escalation
      const bad = evaluateDisputeTransition({
        ...BASE_DISPUTE,
        crossBusinessRequested: true,
        authorityFlags: { dataEqualsAuthority: true },
      });
      assert.equal(bad.ok, false);
      assert.ok(bad.violations.some((v) => v.code === "CROSS_BUSINESS_ESCALATION_BLOCKED"));
      assert.ok(bad.violations.some((v) => v.code === "AUTHORITY_INVARIANT_TAMPERED"));
    });
  });

  describe("evaluateOstrom8PostContract (G10 Honesty Separation)", () => {
    it("matches PR #28 auditDigest and honestly separates contract-defined-in-osdk from 0 live journal records", () => {
      const r1 = evaluateOstrom8PostContract();
      const r2 = evaluateOstrom8PostContract();

      assert.equal(r1.ok, true);
      assert.equal(r1.baselineDigestMatched, true);
      assert.equal(r1.observedPr28AuditDigest, PR28_AUDIT_DIGEST);
      assert.equal(r1.postContractAuditDigest, r2.postContractAuditDigest);
      assert.match(r1.postContractAuditDigest, /^[0-9a-f]{64}$/);
      assert.equal(r1.schema, OSTROM_CONTRACTS_SCHEMA);
      assert.equal(r1.issue, OSTROM_CONTRACTS_ISSUE);
      assert.equal(r1.parentIssue, OSTROM_CONTRACTS_PARENT_ISSUE);
      assert.equal(r1.botItem, OSTROM_CONTRACTS_BOT_ITEM);
      assert.equal(r1.handanScope, OSTROM_CONTRACTS_HANDAN_SCOPE);
      assert.deepEqual(r1.authorityInvariants, {
        proposalOnly: true,
        grantsAuthority: false,
        dataEqualsAuthority: false,
      });

      assert.equal(r1.summary.osdkContractDefinedCount, 3);
      assert.deepEqual(r1.summary.osdkContractDefinedIds, MISSING_3_OSTROM_IDS);
      assert.equal(r1.summary.liveEnactedNewContractsCount, 0);
      assert.equal(r1.summary.liveJournalCurrentEntries, 0);
      assert.equal(r1.summary.liveJournalProposalsEntries, 0);
      assert.equal(r1.summary.liveJournalRunsExists, false);
      assert.deepEqual(r1.summary.pr28StatusCounts, {
        "evidenced-in-repo": 2,
        "partial-contract-only": 3,
        "missing-gap": 3,
      });
      // G10 honesty invariant: live status counts are NOT inflated
      assert.deepEqual(r1.summary.liveOverallHonestCounts, {
        "evidenced-in-repo": 2,
        "partial-contract-only": 3,
        "missing-gap": 3,
      });

      for (const id of MISSING_3_OSTROM_IDS) {
        const row = r1.principles.find((p) => p.principleId === id);
        assert.ok(row);
        assert.equal(row.pr28Status, "missing-gap");
        assert.equal(row.osdkContractStatus, "contract-defined-in-osdk");
        assert.equal(row.liveEnactmentStatus, "not-enacted-0-live-records");
        assert.equal(row.liveJournalRecords, 0);
      }

      // Mismatched baseline digest fails closed
      const badDigest = evaluateOstrom8PostContract(undefined, "0".repeat(64));
      assert.equal(badDigest.ok, false);
      assert.equal(badDigest.baselineDigestMatched, false);
      assert.ok(badDigest.violations.some((v) => v.code === "PR28_BASELINE_DIGEST_MISMATCH"));
    });
  });
});
