import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordLoopEvidence {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    evidenceDigest: {
      displayName: 'EvidenceDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    homophilyDiscount: {
      displayName: 'HomophilyDiscount';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    lockInExitBarrier: {
      displayName: 'LockInExitBarrier';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    monitorCost: {
      displayName: 'MonitorCost';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    networkEffectPolicyRef: {
      displayName: 'NetworkEffectPolicyRef';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    paidReferralBounty: {
      displayName: 'PaidReferralBounty';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    phase: {
      displayName: 'Phase';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    verified: {
      displayName: 'Verified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
  };

  /**
   * Appends an evidence record to the journal from the observe-evaluate-decide-act loop. AWAI-4555: loop evidence for growth/support roles carries networkEffectPolicyRef against awai.wellbecoming-network-effect.osdk.v1; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly evidenceDigest: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly homophilyDiscount?: ActionParam.PrimitiveType<'double'> | null;

    readonly lockInExitBarrier?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly monitorCost?: ActionParam.PrimitiveType<'double'> | null;

    readonly networkEffectPolicyRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly paidReferralBounty?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly phase: ActionParam.PrimitiveType<'string'>;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verified: ActionParam.PrimitiveType<'boolean'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Appends an evidence record to the journal from the observe-evaluate-decide-act loop. AWAI-4555: loop evidence for growth/support roles carries networkEffectPolicyRef against awai.wellbecoming-network-effect.osdk.v1; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordLoopEvidence.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordLoopEvidence.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Appends an evidence record to the journal from the observe-evaluate-decide-act loop. AWAI-4555: loop evidence for growth/support roles carries networkEffectPolicyRef against awai.wellbecoming-network-effect.osdk.v1; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} evidenceDigest
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} [homophilyDiscount]
 * @param {ActionParam.PrimitiveType<"boolean">} [lockInExitBarrier]
 * @param {ActionParam.PrimitiveType<"double">} [monitorCost]
 * @param {ActionParam.PrimitiveType<"string">} [networkEffectPolicyRef]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"boolean">} [paidReferralBounty]
 * @param {ActionParam.PrimitiveType<"string">} phase
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"boolean">} verified
 */
export interface recordLoopEvidence extends ActionDefinition<recordLoopEvidence.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordLoopEvidence';
    description: 'Appends an evidence record to the journal from the observe-evaluate-decide-act loop. AWAI-4555: loop evidence for growth/support roles carries networkEffectPolicyRef against awai.wellbecoming-network-effect.osdk.v1; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed.';
    displayName: 'Record Loop Evidence';
    modifiedEntities: {
      JournalEntry: {
        created: true;
        modified: false;
      };
    };
    parameters: recordLoopEvidence.ParamsDefinition;
    rid: 'ri.action.record-loop-evidence';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-loop-evidence';

    signatures: recordLoopEvidence.Signatures;
  };
  apiName: 'recordLoopEvidence';
  type: 'action';
  unsanitizedApiName: 'record-loop-evidence';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordLoopEvidence: recordLoopEvidence = {
  apiName: 'recordLoopEvidence',
  type: 'action',
  unsanitizedApiName: 'record-loop-evidence',
  osdkMetadata: $osdkMetadata,
};
