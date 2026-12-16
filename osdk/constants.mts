export const REPO_FULL_NAME = "network-awai/app-yakuwari" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-yakuwari-v1" as const;
export const ONTOLOGY_NAMESPACE = "network.awai.yakuwarioperatingroles" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppYakuwari" as const;
export const ONTOLOGY_DISPLAY_NAME = "Yakuwari Operating Roles" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the operating roles of awai network businesses — role assignment, fleet capacity, dispatch effects, and append-only evidence journaling." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "yakuwariOperatingRolesToRepositoryAnchor",
    "fromObject": "Business",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "yakuwariOperatingRolesToCanonicalParent",
    "fromObject": "Business",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 5 as const;
export const SDK_PACKAGE_NAME = "@itonami/yakuwari-operating-roles-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "Business": "entityId",
  "OperatingRole": "entityId",
  "Fleet": "entityId",
  "DispatchEffect": "entityId",
  "JournalEntry": "entityId",
  "WorkforceTemplate": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "register-business": {
    "objectType": "Business",
    "primaryKey": "entityId"
  },
  "assign-operating-role": {
    "objectType": "OperatingRole",
    "primaryKey": "entityId"
  },
  "sync-fleet-capacity": {
    "objectType": "Fleet",
    "primaryKey": "entityId"
  },
  "dispatch-tamaki-effect": {
    "objectType": "DispatchEffect",
    "primaryKey": "entityId"
  },
  "record-loop-evidence": {
    "objectType": "JournalEntry",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
