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
    capabilityCeiling: {
      displayName: 'CapabilityCeiling';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    globalWip: {
      displayName: 'GlobalWip';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    lastSynced: {
      displayName: 'LastSynced';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    runnerPoolSize: {
      displayName: 'RunnerPoolSize';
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
   * Synchronize the global WIP, runner pool, and capability ceiling across the fleet.
   */
  export interface Params {
    readonly capabilityCeiling: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly globalWip: ActionParam.PrimitiveType<'integer'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly lastSynced?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly runnerPoolSize: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Synchronize the global WIP, runner pool, and capability ceiling across the fleet.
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
 * Synchronize the global WIP, runner pool, and capability ceiling across the fleet.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} capabilityCeiling
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} globalWip
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastSynced]
 * @param {ActionParam.PrimitiveType<"integer">} runnerPoolSize
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface syncFleetCapacity extends ActionDefinition<syncFleetCapacity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'syncFleetCapacity';
    description: 'Synchronize the global WIP, runner pool, and capability ceiling across the fleet.';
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
