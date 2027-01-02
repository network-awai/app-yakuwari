import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUDIT_THRESHOLDS,
  IMPLICIT_CONTRACT_AUDIT_BOT_ITEM,
  IMPLICIT_CONTRACT_AUDIT_HANDAN_SCOPE,
  IMPLICIT_CONTRACT_AUDIT_ISSUE,
  IMPLICIT_CONTRACT_AUDIT_SCHEMA,
  evaluateCrowdingOutRisk,
  runImplicitContractAudit,
  type CrowdingOutEvaluationInput,
} from "./implicit-contract-audit.mts";

const POSITIVE_CROWDING_OUT_INPUT: CrowdingOutEvaluationInput = {
  contextId: "app-aozora/community-kizuna",
  mechanismName: "Normative gratitude and non-priced feedback with free withdrawal",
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
};

describe("Wave 6a implicit contract audit for app-yakuwari (AWAI-5219)", () => {
  it("runs deterministically across all real 27 businesses / 162 roles with exact SHA-256 digest", () => {
    const r1 = runImplicitContractAudit();
    const r2 = runImplicitContractAudit();

    assert.equal(r1.auditDigest, r2.auditDigest);
    assert.match(r1.auditDigest, /^[0-9a-f]{64}$/);
    assert.equal(r1.schema, IMPLICIT_CONTRACT_AUDIT_SCHEMA);
    assert.equal(r1.issue, IMPLICIT_CONTRACT_AUDIT_ISSUE);
    assert.equal(r1.botItem, IMPLICIT_CONTRACT_AUDIT_BOT_ITEM);
    assert.equal(r1.handanScope, IMPLICIT_CONTRACT_AUDIT_HANDAN_SCOPE);
    assert.deepEqual(r1.authorityInvariants, {
      proposalOnly: true,
      grantsAuthority: false,
      dataEqualsAuthority: false,
    });

    // Audit 1 real counts
    const s = r1.audit1FormVsUse.summary;
    assert.equal(s.totalBusinesses, 27);
    assert.equal(s.totalDeclaredRoles, 162);
    assert.equal(s.totalAuthoredRoles, 79);
    assert.equal(s.totalTemplateFilledRoles, 83);
    assert.equal(s.totalEffectiveRoles, 162);
    assert.equal(s.totalMissingRoles, 0);
    assert.equal(s.totalDeclaredAbsentRoles, 85);
    assert.equal(s.totalCapabilityGatedRoles, 157);
    assert.equal(s.totalZeroGateRoles, 5);
    assert.equal(s.totalAutonomousPublishExceptions, 2);
    assert.equal(s.overallOverrideRatio, 0.4877);
    assert.deepEqual(r1.audit1FormVsUse.autonomousPublishExceptionRoles, [
      "club-shinshi/cast-member",
      "club-shinshi/producer",
    ]);
    assert.equal(r1.audit1FormVsUse.businesses.length, 27);
    assert.ok(r1.audit1FormVsUse.documentedDivergences.length >= 4);
  });

  it("evaluates Ostrom 8 principles honestly without fabricating 8/8 coverage", () => {
    const report = runImplicitContractAudit();
    const { principles, statusCounts } = report.audit2Ostrom8;

    assert.equal(principles.length, 8);
    const expectedIds = [
      "clearly-defined-boundaries",
      "congruence-local-conditions",
      "collective-choice",
      "monitoring",
      "graduated-sanctions",
      "conflict-resolution",
      "rights-to-organize",
      "nested-enterprises",
    ];
    assert.deepEqual(
      principles.map((p) => p.principleId),
      expectedIds,
    );

    // Honesty invariant: must NOT report fake 8/8 green
    assert.ok(statusCounts["evidenced-in-repo"] < 8);
    assert.ok(
      statusCounts["missing-gap"] >= 1 || statusCounts["partial-contract-only"] >= 1,
      "must surface at least one missing-gap or partial-contract-only",
    );
    assert.equal(statusCounts["missing-gap"], 3);
    assert.equal(statusCounts["partial-contract-only"], 3);
    assert.equal(statusCounts["evidenced-in-repo"], 2);

    const byId = new Map(principles.map((p) => [p.principleId, p]));
    assert.equal(byId.get("collective-choice")?.status, "missing-gap");
    assert.equal(byId.get("graduated-sanctions")?.status, "missing-gap");
    assert.equal(byId.get("conflict-resolution")?.status, "missing-gap");
    assert.equal(byId.get("monitoring")?.status, "partial-contract-only");
    assert.equal(byId.get("congruence-local-conditions")?.status, "partial-contract-only");
    assert.equal(byId.get("rights-to-organize")?.status, "partial-contract-only");
    assert.equal(byId.get("clearly-defined-boundaries")?.status, "evidenced-in-repo");
    assert.equal(byId.get("nested-enterprises")?.status, "evidenced-in-repo");

    for (const p of principles) {
      if (p.status !== "evidenced-in-repo") {
        assert.ok(p.exactGaps.length >= 1, `${p.principleId} must cite exact gaps`);
      }
    }
  });

  it("detects shading/sludge approval bottlenecks, zero-gate roles, and unmeasured contract defaults", () => {
    const report = runImplicitContractAudit();
    const shading = report.audit3ShadingSludge;

    // Zero-gate unbounded-autonomy shading risk detection
    assert.deepEqual(shading.summary.zeroGateRoles, [
      "cloud-itonami/disk-maintainer",
      "cloud-itonami/domain-steward",
      "cloud-itonami/git-maintainer",
      "club-shinshi/cast-member",
      "club-shinshi/producer",
    ]);
    assert.deepEqual(shading.summary.zeroGateBusinesses, [
      "cloud-itonami",
      "club-shinshi",
    ]);

    // Approval-friction bottleneck detection
    assert.ok(shading.summary.approvalBottleneckBusinesses.includes("club-shinshi"));
    assert.ok(shading.summary.approvalBottleneckBusinesses.includes("net-babiniku"));
    assert.ok(shading.summary.approvalBottleneckBusinesses.includes("sumai"));
    assert.ok(shading.summary.approvalBottleneckBusinesses.includes("oppai-fans"));

    // Verify exact ratio math on every business
    for (const b of shading.businesses) {
      const denom = b.voiceRequiredCount + b.approvalRequiredCount + b.blockedCount;
      assert.equal(b.gatedTotal, denom);
      if (denom > 0) {
        const sumRatios = b.approvalRequiredRatio + b.blockedRatio + b.voiceRequiredRatio;
        assert.ok(Math.abs(sumRatios - 1) <= 0.0005, `${b.businessId} ratio sum=${sumRatios}`);
      }
      if (
        b.approvalRequiredRatio >= AUDIT_THRESHOLDS.approvalBottleneckRatio &&
        b.approvalRequiredCount >= AUDIT_THRESHOLDS.approvalBottleneckMinCount
      ) {
        assert.ok(b.flags.includes("sludge-approval-bottleneck-candidate"));
      }
      if (b.zeroGateRoleCount > 0) {
        assert.ok(b.flags.includes("unbounded-autonomy-shading-risk"));
      }
    }

    // Blocked-heavy boundary check (hyakka read-only corpus & dougaka)
    assert.ok(shading.summary.blockedHeavyBusinesses.includes("hyakka"));
    assert.ok(shading.summary.blockedHeavyBusinesses.includes("dougaka"));

    // Contract defaults must be honestly marked unmeasured
    assert.equal(shading.contractDefaultChecks.length, 2);
    for (const check of shading.contractDefaultChecks) {
      assert.equal(check.measurementStatus, "contract-default-unmeasured");
      assert.equal(check.empiricalPrimaryMeasurement, false);
      assert.equal(check.perBusinessMeasuredCount, 0);
    }
  });

  it("enforces fail-closed motivational crowding-out evaluator on positive vs negative controls", () => {
    const pos = evaluateCrowdingOutRisk(POSITIVE_CROWDING_OUT_INPUT);
    assert.equal(pos.ok, true);
    assert.equal(pos.decision, "admitted-non-crowding");
    assert.equal(pos.riskLevel, "low");
    assert.equal(pos.riskScore, 0);
    assert.equal(pos.violations.length, 0);
    assert.equal(pos.proposalOnly, true);
    assert.equal(pos.grantsAuthority, false);
    assert.equal(pos.dataEqualsAuthority, false);
    assert.match(pos.evaluationDigest, /^[0-9a-f]{64}$/);
    assert.equal(evaluateCrowdingOutRisk(POSITIVE_CROWDING_OUT_INPUT).evaluationDigest, pos.evaluationDigest);

    const negatives: Array<[string, Partial<CrowdingOutEvaluationInput>, string]> = [
      [
        "late fine replacing norm",
        { introducesPricedFineForNormViolation: true },
        "PRICED_FINE_REPLACING_NORM",
      ],
      ["referral bounty", { introducesReferralBounty: true }, "REFERRAL_BOUNTY_CROWDING_OUT"],
      ["paid endorsement", { introducesPerEndorsementPay: true }, "PAID_ENDORSEMENT_CROWDING_OUT"],
      ["punitive leaderboard G8", { introducesPunitiveLeaderboard: true }, "PUNITIVE_LEADERBOARD_G8"],
      ["attendance mint", { introducesAttendanceMint: true }, "ATTENDANCE_MINT_CROWDING_OUT"],
      [
        "wellbeing reward coupling G8",
        { couplesWellbeingToRewardOrPenalty: true },
        "WELLBEING_REWARD_COUPLING_G8",
      ],
      ["lock-in exit penalty", { lockInOrExitPenalty: true }, "LOCK_IN_EXIT_PENALTY"],
      ["free exit disabled", { freeExitPreserved: false }, "FREE_EXIT_NOT_PRESERVED"],
      [
        "social norm replaced by price",
        { monetizationReplacesSocialNorm: true },
        "SOCIAL_NORM_REPLACED_BY_PRICE",
      ],
    ];

    for (const [label, patch, expectedCode] of negatives) {
      const res = evaluateCrowdingOutRisk({ ...POSITIVE_CROWDING_OUT_INPUT, ...patch });
      assert.equal(res.ok, false, label);
      assert.equal(res.decision, "flagged-crowding-out-risk", label);
      assert.ok(
        res.violations.some((v) => v.code === expectedCode),
        `${label}: expected ${expectedCode}, got ${res.violations.map((v) => v.code).join(",")}`,
      );
      assert.equal(res.proposalOnly, true, label);
      assert.equal(res.grantsAuthority, false, label);
      assert.equal(res.dataEqualsAuthority, false, label);
    }

    // Embedded reference suite matches polarity expectations
    const report = runImplicitContractAudit();
    assert.equal(report.audit4CrowdingOutControls.length, 5);
    for (const c of report.audit4CrowdingOutControls) {
      if (c.polarity === "positive-control") {
        assert.equal(c.result.ok, true, c.caseId);
      } else {
        assert.equal(c.result.ok, false, c.caseId);
      }
    }
  });

  it("emits JUN-1848 proposals with strict fact/hypothesis separation and zero modification authority", () => {
    const report = runImplicitContractAudit();
    const proposals = report.audit5Jun1848Proposals;

    assert.ok(proposals.length >= 6);
    for (const p of proposals) {
      assert.equal(p.grantsPermissionToModify, false, p.proposalId);
      assert.equal(p.preservesAuthorityCheck, true, p.proposalId);
      assert.equal(p.preservesStopAndAudit, true, p.proposalId);
      assert.equal(p.proposalOnly, true, p.proposalId);
      assert.equal(p.grantsAuthority, false, p.proposalId);
      assert.equal(p.dataEqualsAuthority, false, p.proposalId);
      assert.ok(p.observedFacts.length >= 1, `${p.proposalId} observedFacts must be non-empty`);
      assert.ok(p.hypotheses.length >= 1, `${p.proposalId} hypotheses must be non-empty`);
      assert.ok(p.purposeToProtect.length > 0, `${p.proposalId} purposeToProtect required`);
      assert.ok(p.expectedEffect.length > 0, `${p.proposalId} expectedEffect required`);
      assert.ok(p.risks.length >= 1, `${p.proposalId} risks must be non-empty`);
      assert.ok(p.verificationMethod.length > 0, `${p.proposalId} verificationMethod required`);

      // Disjoint sets: no observedFact duplicated verbatim as a hypothesis
      const factSet = new Set(p.observedFacts);
      for (const h of p.hypotheses) {
        assert.equal(factSet.has(h), false, `${p.proposalId} must keep observedFacts and hypotheses separate`);
      }
    }
  });
});
