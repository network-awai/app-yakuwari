import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for network-awai/app-yakuwari under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objBusiness = defineObject({
  apiName: "Business",
  displayName: "Business",
  pluralDisplayName: "Businesses",
  description: "A business entity in the awai network with a defined role set and declared capability gaps.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    name: str(),
    isicCode: str(),
    domain: str(),
    active: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objOperatingRole = defineObject({
  apiName: "OperatingRole",
  displayName: "Operating Role",
  pluralDisplayName: "Operating Roles",
  description: "An operating role assigned to a business, defining what it may do alone and which slot it occupies.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    roleName: str(),
    capabilityCeiling: int(),
    slotPosition: int(),
    lastActivated: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFleet = defineObject({
  apiName: "Fleet",
  displayName: "Fleet",
  pluralDisplayName: "Fleets",
  description: "Global work-in-progress, runner pool, weights, and capability ceiling for the entire awai network.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    globalWip: int(),
    runnerPoolSize: int(),
    capabilityCeiling: int(),
    lastSynced: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objWorkforceTemplate = defineObject({
  apiName: "WorkforceTemplate",
  displayName: "Workforce Template",
  pluralDisplayName: "Workforce Templates",
  description: "A shared job, cadence, or capability template used to fill declared gaps in business roles.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    templateName: str(),
    cadenceInterval: int(),
    capabilityLevel: int(),
    shared: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objJournalEntry = defineObject({
  apiName: "JournalEntry",
  displayName: "Journal Entry",
  pluralDisplayName: "Journal Entrys",
  description: "An append-only evidence record produced by the observe-evaluate-decide-act loop.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    phase: str(),
    evidence: str(),
    timestamp: ts(),
    verified: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDispatchEffect = defineObject({
  apiName: "DispatchEffect",
  displayName: "Dispatch Effect",
  pluralDisplayName: "Dispatch Effects",
  description: "An effect produced by the loop that maps to a tamaki invocation for execution.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    effectType: str(),
    targetTamaki: str(),
    executed: bool(),
    dispatchedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBusinessHasRole = defineLink({
  apiName: "businessHasRole",
  one: {
    object: objBusiness,
    metadata: {
      apiName: "roles",
      displayName: "roles",
      pluralDisplayName: "roles",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objOperatingRole,
    metadata: {
      apiName: "business",
      displayName: "business",
      pluralDisplayName: "business",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkRoleFillsTemplate = defineLink({
  apiName: "roleFillsTemplate",
  one: {
    object: objOperatingRole,
    metadata: {
      apiName: "filledBy",
      displayName: "filledBy",
      pluralDisplayName: "filledBy",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWorkforceTemplate,
    metadata: {
      apiName: "fillingRoles",
      displayName: "fillingRoles",
      pluralDisplayName: "fillingRoles",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFleetGovernsBusiness = defineLink({
  apiName: "fleetGovernsBusiness",
  one: {
    object: objFleet,
    metadata: {
      apiName: "governedBusinesses",
      displayName: "governedBusinesses",
      pluralDisplayName: "governedBusinesses",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBusiness,
    metadata: {
      apiName: "governingFleet",
      displayName: "governingFleet",
      pluralDisplayName: "governingFleet",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBusinessProducesEntry = defineLink({
  apiName: "businessProducesEntry",
  one: {
    object: objBusiness,
    metadata: {
      apiName: "journalEntries",
      displayName: "journalEntries",
      pluralDisplayName: "journalEntries",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objJournalEntry,
    metadata: {
      apiName: "producingBusiness",
      displayName: "producingBusiness",
      pluralDisplayName: "producingBusiness",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkEntryYieldsEffect = defineLink({
  apiName: "entryYieldsEffect",
  one: {
    object: objJournalEntry,
    metadata: {
      apiName: "effects",
      displayName: "effects",
      pluralDisplayName: "effects",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDispatchEffect,
    metadata: {
      apiName: "sourceEntry",
      displayName: "sourceEntry",
      pluralDisplayName: "sourceEntry",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionRegisterBusiness = defineCreateObjectAction({
  objectType: objBusiness,
  apiName: "register-business",
  displayName: "Register Business",
  description: "Register a new business entity with its ISIC classification and domain.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    name: reqStr(),
    isicCode: reqStr(),
    domain: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionAssignOperatingRole = defineCreateObjectAction({
  objectType: objOperatingRole,
  apiName: "assign-operating-role",
  displayName: "Assign Operating Role",
  description: "Assign an operating role to a business with a defined capability ceiling and slot position.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    roleName: reqStr(),
    capabilityCeiling: reqInt(),
    slotPosition: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSyncFleetCapacity = defineCreateObjectAction({
  objectType: objFleet,
  apiName: "sync-fleet-capacity",
  displayName: "Sync Fleet Capacity",
  description: "Synchronize the global WIP, runner pool, and capability ceiling across the fleet.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    globalWip: reqInt(),
    runnerPoolSize: reqInt(),
    capabilityCeiling: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordLoopEvidence = defineCreateObjectAction({
  objectType: objJournalEntry,
  apiName: "record-loop-evidence",
  displayName: "Record Loop Evidence",
  description: "Append an evidence record to the journal from the observe-evaluate-decide-act loop.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    phase: reqStr(),
    evidence: reqStr(),
    timestamp: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDispatchTamakiEffect = defineCreateObjectAction({
  objectType: objDispatchEffect,
  apiName: "dispatch-tamaki-effect",
  displayName: "Dispatch Tamaki Effect",
  description: "Create and dispatch a tamaki invocation from a loop effect.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    effectType: reqStr(),
    targetTamaki: reqStr(),
    executed: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
