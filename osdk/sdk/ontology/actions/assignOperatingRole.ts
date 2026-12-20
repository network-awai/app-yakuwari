import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace assignOperatingRole {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assignedAt: {
      displayName: 'AssignedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    autonomous: {
      displayName: 'Autonomous';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    capabilityCeiling: {
      displayName: 'CapabilityCeiling';
      multiplicity: false;
      nullable: false;
      type: 'double';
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
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    roleName: {
      displayName: 'RoleName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    slotIndex: {
      displayName: 'SlotIndex';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
  };

  /**
   * Assigns an operating role to a business, setting slot index and capability ceiling. AWAI-4555: growth/support roles bind to awai.wellbecoming-network-effect.osdk.v1 via networkEffectPolicyRef; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed. The policy ref grants no spend, send or publish authority.
   */
  export interface Params {
    readonly assignedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly autonomous?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly capabilityCeiling: ActionParam.PrimitiveType<'double'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly homophilyDiscount?: ActionParam.PrimitiveType<'double'> | null;

    readonly lockInExitBarrier?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly monitorCost?: ActionParam.PrimitiveType<'double'> | null;

    readonly networkEffectPolicyRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly paidReferralBounty?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly roleName: ActionParam.PrimitiveType<'string'>;

    readonly slotIndex: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Assigns an operating role to a business, setting slot index and capability ceiling. AWAI-4555: growth/support roles bind to awai.wellbecoming-network-effect.osdk.v1 via networkEffectPolicyRef; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed. The policy ref grants no spend, send or publish authority.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: assignOperatingRole.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<assignOperatingRole.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Assigns an operating role to a business, setting slot index and capability ceiling. AWAI-4555: growth/support roles bind to awai.wellbecoming-network-effect.osdk.v1 via networkEffectPolicyRef; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed. The policy ref grants no spend, send or publish authority.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [assignedAt]
 * @param {ActionParam.PrimitiveType<"boolean">} [autonomous]
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"double">} capabilityCeiling
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} [homophilyDiscount]
 * @param {ActionParam.PrimitiveType<"boolean">} [lockInExitBarrier]
 * @param {ActionParam.PrimitiveType<"double">} [monitorCost]
 * @param {ActionParam.PrimitiveType<"string">} [networkEffectPolicyRef]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"boolean">} [paidReferralBounty]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} roleName
 * @param {ActionParam.PrimitiveType<"integer">} slotIndex
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface assignOperatingRole extends ActionDefinition<assignOperatingRole.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'assignOperatingRole';
    description: 'Assigns an operating role to a business, setting slot index and capability ceiling. AWAI-4555: growth/support roles bind to awai.wellbecoming-network-effect.osdk.v1 via networkEffectPolicyRef; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed. The policy ref grants no spend, send or publish authority.';
    displayName: 'Assign Operating Role';
    modifiedEntities: {
      OperatingRole: {
        created: true;
        modified: false;
      };
    };
    parameters: assignOperatingRole.ParamsDefinition;
    rid: 'ri.action.assign-operating-role';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'assign-operating-role';

    signatures: assignOperatingRole.Signatures;
  };
  apiName: 'assignOperatingRole';
  type: 'action';
  unsanitizedApiName: 'assign-operating-role';
  osdkMetadata: typeof $osdkMetadata;
}

export const assignOperatingRole: assignOperatingRole = {
  apiName: 'assignOperatingRole',
  type: 'action',
  unsanitizedApiName: 'assign-operating-role',
  osdkMetadata: $osdkMetadata,
};
