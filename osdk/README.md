<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# network-awai/app-yakuwari — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.network-awai-app-yakuwari-v1`
- **Display Name**: Yakuwari Operating Roles
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `yakuwariOperatingRolesToRepositoryAnchor` -> `gov.RepositoryAnchor`, `yakuwariOperatingRolesToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 5 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `Business` (PK: `entityId`) — A registered business entity within the awai network, carrying its role set and declared capability gaps.
- `OperatingRole` (PK: `entityId`) — An operating role assigned to a business, defining what it may do alone and which slot it occupies in the loop.
- `Fleet` (PK: `entityId`) — Global fleet state tracking WIP limits, runner pool, weights, and capability ceiling across all businesses.
- `DispatchEffect` (PK: `entityId`) — An effect produced by the dispatch phase, invoking tamaki actions on target businesses.
- `JournalEntry` (PK: `entityId`) — An append-only evidence record from the observe-evaluate-decide-act-record loop.
- `WorkforceTemplate` (PK: `entityId`) — A shared job/cadence/capability template used to fill declared gaps in business role sets.
