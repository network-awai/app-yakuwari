import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace syncFleetCapacity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    capabilityCeiling: {
      displayName: 'CapabilityCeiling';
      multiplicity: false;
      nullable: true;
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
    globalWeight: {
      displayName: 'GlobalWeight';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    runnerPoolSize: {
      displayName: 'RunnerPoolSize';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    syncedAt: {
      displayName: 'SyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
    wipLimit: {
      displayName: 'WipLimit';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  /**
   * Synchronizes global WIP limits, runner pool, and capability ceiling across the fleet.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly capabilityCeiling?: ActionParam.PrimitiveType<'double'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly globalWeight: ActionParam.PrimitiveType<'double'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly runnerPoolSize: ActionParam.PrimitiveType<'integer'>;

    readonly syncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly wipLimit: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Synchronizes global WIP limits, runner pool, and capability ceiling across the fleet.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: syncFleetCapacity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<syncFleetCapacity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Synchronizes global WIP limits, runner pool, and capability ceiling across the fleet.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"double">} [capabilityCeiling]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"double">} globalWeight
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"integer">} runnerPoolSize
 * @param {ActionParam.PrimitiveType<"timestamp">} [syncedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"integer">} wipLimit
 */
export interface syncFleetCapacity extends ActionDefinition<syncFleetCapacity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'syncFleetCapacity';
    description: 'Synchronizes global WIP limits, runner pool, and capability ceiling across the fleet.';
    displayName: 'Sync Fleet Capacity';
    modifiedEntities: {
      Fleet: {
        created: true;
        modified: false;
      };
    };
    parameters: syncFleetCapacity.ParamsDefinition;
    rid: 'ri.action.sync-fleet-capacity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'sync-fleet-capacity';

    signatures: syncFleetCapacity.Signatures;
  };
  apiName: 'syncFleetCapacity';
  type: 'action';
  unsanitizedApiName: 'sync-fleet-capacity';
  osdkMetadata: typeof $osdkMetadata;
}

export const syncFleetCapacity: syncFleetCapacity = {
  apiName: 'syncFleetCapacity',
  type: 'action',
  unsanitizedApiName: 'sync-fleet-capacity',
  osdkMetadata: $osdkMetadata,
};
