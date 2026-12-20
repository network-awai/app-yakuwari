import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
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
const optStr = () => ({ customParameterType: "string" as const, required: false });
const optInt = () => ({ customParameterType: "integer" as const, required: false });
const optDbl = () => ({ customParameterType: "double" as const, required: false });
const optBool = () => ({ customParameterType: "boolean" as const, required: false });

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objBusiness = defineObject({
  apiName: "Business",
  displayName: "Business",
  pluralDisplayName: "Businesses",
  description: "A registered business entity within the awai network, carrying its role set and declared capability gaps.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    name: str(),
    isicCode: str(),
    domain: str(),
    active: bool(),
    registeredAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objOperatingRole = defineObject({
  apiName: "OperatingRole",
  displayName: "Operating Role",
  pluralDisplayName: "Operating Roles",
  description: "An operating role assigned to a business, defining what it may do alone and which slot it occupies in the loop.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    roleName: str(),
    slotIndex: int(),
    capabilityCeiling: dbl(),
    autonomous: bool(),
    networkEffectPolicyRef: str(),
    monitorCost: dbl(),
    homophilyDiscount: dbl(),
    paidReferralBounty: bool(),
    lockInExitBarrier: bool(),
    assignedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFleet = defineObject({
  apiName: "Fleet",
  displayName: "Fleet",
  pluralDisplayName: "Fleets",
  description: "Global fleet state tracking WIP limits, runner pool, weights, and capability ceiling across all businesses.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    wipLimit: int(),
    runnerPoolSize: int(),
    globalWeight: dbl(),
    capabilityCeiling: dbl(),
    syncedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDispatchEffect = defineObject({
  apiName: "DispatchEffect",
  displayName: "Dispatch Effect",
  pluralDisplayName: "Dispatch Effects",
  description: "An effect produced by the dispatch phase, invoking tamaki actions on target businesses.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    effectType: str(),
    targetBusinessId: str(),
    executed: bool(),
    dispatchedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objJournalEntry = defineObject({
  apiName: "JournalEntry",
  displayName: "Journal Entry",
  pluralDisplayName: "Journal Entrys",
  description: "An append-only evidence record from the observe-evaluate-decide-act-record loop.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    phase: str(),
    evidenceDigest: str(),
    verified: bool(),
    networkEffectPolicyRef: str(),
    monitorCost: dbl(),
    homophilyDiscount: dbl(),
    paidReferralBounty: bool(),
    lockInExitBarrier: bool(),
    recordedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objWorkforceTemplate = defineObject({
  apiName: "WorkforceTemplate",
  displayName: "Workforce Template",
  pluralDisplayName: "Workforce Templates",
  description: "A shared job/cadence/capability template used to fill declared gaps in business role sets.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    templateName: str(),
    cadenceInterval: int(),
    capabilityWeight: dbl(),
    reusable: bool(),
    createdFrom: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBusinessHasOperatingRole = defineLink({
  apiName: "businessHasOperatingRole",
  one: {
    object: objBusiness,
    metadata: {
      apiName: "operatingRoles",
      displayName: "operatingRoles",
      pluralDisplayName: "operatingRoles",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objOperatingRole,
    metadata: {
      apiName: "parentBusiness",
      displayName: "parentBusiness",
      pluralDisplayName: "parentBusiness",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkOperatingRoleAssignedToBusiness = defineLink({
  apiName: "operatingRoleAssignedToBusiness",
  one: {
    object: objOperatingRole,
    metadata: {
      apiName: "assignedBusiness",
      displayName: "assignedBusiness",
      pluralDisplayName: "assignedBusiness",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBusiness,
    metadata: {
      apiName: "assignedRoles",
      displayName: "assignedRoles",
      pluralDisplayName: "assignedRoles",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDispatchEffectTargetsBusiness = defineLink({
  apiName: "dispatchEffectTargetsBusiness",
  one: {
    object: objDispatchEffect,
    metadata: {
      apiName: "targetBusiness",
      displayName: "targetBusiness",
      pluralDisplayName: "targetBusiness",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBusiness,
    metadata: {
      apiName: "dispatchEffects",
      displayName: "dispatchEffects",
      pluralDisplayName: "dispatchEffects",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkJournalEntryRecordsDispatch = defineLink({
  apiName: "journalEntryRecordsDispatch",
  one: {
    object: objJournalEntry,
    metadata: {
      apiName: "recordedEffect",
      displayName: "recordedEffect",
      pluralDisplayName: "recordedEffect",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDispatchEffect,
    metadata: {
      apiName: "journalEntries",
      displayName: "journalEntries",
      pluralDisplayName: "journalEntries",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkWorkforceTemplateFillsRoleGap = defineLink({
  apiName: "workforceTemplateFillsRoleGap",
  one: {
    object: objWorkforceTemplate,
    metadata: {
      apiName: "filledRole",
      displayName: "filledRole",
      pluralDisplayName: "filledRole",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objOperatingRole,
    metadata: {
      apiName: "fillingTemplates",
      displayName: "fillingTemplates",
      pluralDisplayName: "fillingTemplates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "yakuwariOperatingRolesToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "yakuwariOperatingRolesGovernedRecords",
      displayName: "yakuwariOperatingRolesGovernedRecords",
      pluralDisplayName: "yakuwariOperatingRolesGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBusiness,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "yakuwariOperatingRolesToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "yakuwariOperatingRolesDomainItems",
      displayName: "yakuwariOperatingRolesDomainItems",
      pluralDisplayName: "yakuwariOperatingRolesDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBusiness,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterBusiness = defineCreateObjectAction({
  objectType: objBusiness,
  apiName: "register-business",
  displayName: "Register Business",
  description: "Registers a new business entity in the awai network with ISIC classification and domain assignment.",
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
  description: "Assigns an operating role to a business, setting slot index and capability ceiling. AWAI-4555: growth/support roles bind to awai.wellbecoming-network-effect.osdk.v1 via networkEffectPolicyRef; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed. The policy ref grants no spend, send or publish authority.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    roleName: reqStr(),
    slotIndex: reqInt(),
    capabilityCeiling: reqDbl(),
    networkEffectPolicyRef: optStr(),
    monitorCost: optDbl(),
    homophilyDiscount: optDbl(),
    paidReferralBounty: optBool(),
    lockInExitBarrier: optBool(),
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
  description: "Synchronizes global WIP limits, runner pool, and capability ceiling across the fleet.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    wipLimit: reqInt(),
    runnerPoolSize: reqInt(),
    globalWeight: reqDbl(),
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
  description: "Creates and dispatches a tamaki invocation effect targeting a business.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    effectType: reqStr(),
    targetBusinessId: reqStr(),
    executed: reqBool(),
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
  description: "Appends an evidence record to the journal from the observe-evaluate-decide-act loop. AWAI-4555: loop evidence for growth/support roles carries networkEffectPolicyRef against awai.wellbecoming-network-effect.osdk.v1; the runtime rejects paid referral bounties, lock-in exit barriers, G8 ranking fields, homophilyDiscount < 0.50 and monitorCost >= 0.20 fail-closed.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    phase: reqStr(),
    evidenceDigest: reqStr(),
    verified: reqBool(),
    networkEffectPolicyRef: optStr(),
    monitorCost: optDbl(),
    homophilyDiscount: optDbl(),
    paidReferralBounty: optBool(),
    lockInExitBarrier: optBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
