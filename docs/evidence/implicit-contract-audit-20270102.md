# Wave 6a レシート: `app-yakuwari` 契約の暗黙前提監査（Ostrom / Shading / Sludge / Crowding-Out / JUN-1848）(`AWAI-5219`)

- **Linear**: `AWAI-5219` (親 `AWAI-5198` / 原本台帳 `AWAI-5196` / `JUN-1848`, Kotoba Labs)
- **Bot Item**: `1918` / **Handan Scope**: `codex:AWAI-5219`
- **Repository**: `network-awai/app-yakuwari` (branch `rd/wave6a-implicit-contract-audit`, base `origin/main` `80d3f7a19029f6572ab50661e6ebf471b283c33a` / PR #27)
- **監査モジュール**: [implicit-contract-audit.mts](../../osdk/implicit-contract-audit.mts) / [implicit-contract-audit.test.mts](../../osdk/implicit-contract-audit.test.mts)
- **機械可読レシート**: [implicit-contract-audit-20270102.json](./implicit-contract-audit-20270102.json)
- **権限不変条件**: `proposalOnly: true`, `grantsAuthority: false`, `dataEqualsAuthority: false`（提案は同意・安全・権限ゲートを免除しない）
- **厳格追加変更**: 既存の `yakuwari/*.edn`, `businesses.edn`, `workforce.edn`, `osdk/wakuwaku-kizuna-policy.mts` は一切変更せず。

## ダイジェスト & 検証サマリ

| 項目 | 値 |
| --- | --- |
| `baseWakuwakuAuditDigest` | `7d4c2c70656a8f8e177ce01e80941737d40358d7c8c464d206444a5cf2714f0d` |
| `auditDigest` (Wave 6a) | `c752eb71c856603129e1baedeec72570ec8c19bcd002dfe9b2e5dc6ce08a17ac` |
| `implicit-contract-audit-20270102.json` SHA-256 | `34f9dd0fe019271d4790c24804ae20c12a3768d24df03d1ee54cd6af7b098887` |
| SDK verify (`verify-sdk`) | 21 SDK files + `ontology.json` byte-for-byte (`f786d64f3e22019f56b995c9691783ff0e7789f13623d307bcf2e123952a79ec`) |
| `typecheck` / `test` | `tsc --noEmit` pass / **14/14 pass** (3 suites: `implicit-contract-audit` 5, `osdk` 3, `wakuwaku-kizuna-policy` 6) |

## Audit 1: Rules-in-Form vs Rules-in-Use ギャップサマリ

- **総事業数 / 総宣言ロール数**: **27 事業 / 162 ロール**（欠落 0）
- **テンプレート充填 (`workforce.edn`)**: **83** / **個別上書き (`yakuwari/*.edn`)**: **79**（全体 overrideRatio = **0.4877**）
- **明示的不在宣言 (`:business/roles-absent`)**: **85**
- **明示的ゲート付きロール**: **157 / 162** / **ゼロゲート (`unbounded-autonomy`)**: **5**（`cloud-itonami/disk-maintainer`, `cloud-itonami/domain-steward`, `cloud-itonami/git-maintainer`, `club-shinshi/cast-member`, `club-shinshi/producer`）
- **`:content.publish :autonomous` 例外**: **2**（`club-shinshi/cast-member`, `club-shinshi/producer`）
- **override リスク分布**: high=8, moderate=7, low=2, template-pure=10

### 観測された Form-vs-Use 乖離（repo 内事実のみ）

| ID | 重大度 | 参照元 | Form (宣言) | Use (実態) |
| --- | --- | --- | --- | --- |
| `div-fleet-ceiling-vs-autonomous-publish` | `high` | `fleet.edn (:content.publish :voice-required) vs yakuwari/club-shinshi.edn (ADR-2608291800)` | club-shinshi/cast-member and producer declare :content.publish :autonomous in yakuwari/club-shinshi.edn. | fleet.edn caps :content.publish at :voice-required via awai.registry/ceilinged-policy (strictest-of), narrowing runtime authority while the role EDN text still reads :autonomous. |
| `div-prose-passkey-vs-edn-autonomous` | `moderate` | `yakuwari/cloud-itonami.edn (:cloud-itonami/domain-steward)` | EDN :yakuwari/capabilities marks :domain.approved-proposal.commit as :autonomous (0 explicit non-autonomous gates on the role). | Enforcing human Passkey approval relies on an external host check (authority.api) described only in :note prose rather than an EDN :approval-required gate. |
| `div-declared-runners-vs-profile-default` | `moderate` | `profiles.edn (:awai.profiles/by-role {} and :awai.profiles/by-key)` | Role files declare :yakuwari/runners (:claude / :codex) across 63 roles. | profiles.edn documents that the fleet never reads :yakuwari/runners and resolves roles to :default (murakumo-main) except 9 explicit by-key entries. |
| `div-declared-cadence-vs-scheduler-reality` | `informational` | `workforce.edn (:bot/cadence-minutes header note)` | workforce.edn templates encode numeric :bot/cadence-minutes per role tier (85 / 340 / 2035 min). | Under resident max-active 2, the scheduler governs actual execution interval via resident-job.next-run-at rather than declared cadence values. |
| `div-declared-journal-vs-empty-log` | `high` | `fleet.edn (:awai.fleet/journal) vs journal/current.edn & journal/proposals.edn` | fleet.edn and journal/README.md declare an append-only tick journal and proposals index with 4 MiB rollover. | Observed 0 bytes (0 entries) in journal/current.edn, 58 bytes (0 entries) in journal/proposals.edn, journal/runs.edn exists=false, and rollover is documented as not implemented yet. |

## 27 事業別 監査テーブル（Audit 1 + Audit 3）

`a/v/b/g` = `approval-required / voice-required / blocked / gatedTotal (=v+a+b)`、`aRatio = a/g`, `bRatio = b/g`, `vRatio = v/g`。

| Business | 種別 | 宣言 | Tpl | Auth | 不在 | ovr | 0-gate | autoPub | a/v/b/g | aRatio | bRatio | vRatio | Flags |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | ---: | ---: | --- |
| `animeka` | `work-decomposed-creative-ka` | 8 | 0 | 8 | 2 | 1.0000 | 0 | 0 | 16/8/0/24 | 0.6667 | 0.0000 | 0.3333 | form-use-divergence-risk |
| `app-aozora` | `role-decomposed-startup` | 8 | 3 | 5 | 1 | 0.6250 | 0 | 0 | 11/1/5/17 | 0.6471 | 0.2941 | 0.0588 | — |
| `biyo` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `chuko-sha` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `cloud-itonami` | `role-decomposed-startup` | 12 | 7 | 5 | 0 | 0.4167 | 3 | 0 | 14/1/4/19 | 0.7368 | 0.2105 | 0.0526 | sludge-approval-bottleneck-candidate, unbounded-autonomy-shading-risk |
| `cloud-itonami-numbering` | `role-decomposed-program` | 8 | 7 | 1 | 2 | 0.1250 | 0 | 0 | 12/0/6/18 | 0.6667 | 0.3333 | 0.0000 | — |
| `cloud-murakumo` | `role-decomposed-startup` | 12 | 9 | 3 | 0 | 0.2500 | 0 | 0 | 22/1/12/35 | 0.6286 | 0.3429 | 0.0286 | — |
| `club-shinshi` | `role-decomposed-startup` | 12 | 3 | 9 | 0 | 0.7500 | 2 | 2 (cast-member/producer) | 16/1/4/21 | 0.7619 | 0.1905 | 0.0476 | sludge-approval-bottleneck-candidate, unbounded-autonomy-shading-risk, form-use-divergence-risk |
| `dougaka` | `work-decomposed-creative-ka` | 3 | 0 | 3 | 3 | 1.0000 | 0 | 0 | 4/1/4/9 | 0.4444 | 0.4444 | 0.1111 | blocked-heavy-boundary, form-use-divergence-risk |
| `etzhayyim` | `actor-decomposed-tamaki` | 6 | 0 | 6 | 4 | 1.0000 | 0 | 0 | 2/10/6/18 | 0.1111 | 0.3333 | 0.5556 | form-use-divergence-risk |
| `gameka` | `work-decomposed-creative-ka` | 2 | 0 | 2 | 2 | 1.0000 | 0 | 0 | 4/2/0/6 | 0.6667 | 0.0000 | 0.3333 | form-use-divergence-risk |
| `hyakka` | `analysis-only-corpus` | 1 | 0 | 1 | 8 | 1.0000 | 0 | 0 | 1/0/4/5 | 0.2000 | 0.8000 | 0.0000 | blocked-heavy-boundary, form-use-divergence-risk |
| `inshoku` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `kbb-migration` | `role-decomposed-program` | 3 | 3 | 0 | 6 | 0.0000 | 0 | 0 | 4/0/1/5 | 0.8000 | 0.2000 | 0.0000 | — |
| `kekkon` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `kotobascript` | `role-decomposed-program` | 3 | 3 | 0 | 6 | 0.0000 | 0 | 0 | 4/0/1/5 | 0.8000 | 0.2000 | 0.0000 | — |
| `manabi` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `mangaka` | `work-decomposed-creative-ka` | 5 | 0 | 5 | 3 | 1.0000 | 0 | 0 | 10/5/0/15 | 0.6667 | 0.0000 | 0.3333 | form-use-divergence-risk |
| `net-babiniku` | `role-decomposed-startup` | 9 | 3 | 6 | 1 | 0.6667 | 0 | 0 | 15/0/4/19 | 0.7895 | 0.2105 | 0.0000 | sludge-approval-bottleneck-candidate |
| `net-kotobase` | `role-decomposed-startup` | 9 | 3 | 6 | 1 | 0.6667 | 0 | 0 | 16/1/8/25 | 0.6400 | 0.3200 | 0.0400 | — |
| `network-isekai` | `role-decomposed-startup` | 8 | 3 | 5 | 1 | 0.6250 | 0 | 0 | 12/1/3/16 | 0.7500 | 0.1875 | 0.0625 | sludge-approval-bottleneck-candidate |
| `nexus-x402` | `role-decomposed-startup` | 8 | 3 | 5 | 1 | 0.6250 | 0 | 0 | 16/1/10/27 | 0.5926 | 0.3704 | 0.0370 | — |
| `oppai-fans` | `role-decomposed-startup` | 9 | 4 | 5 | 2 | 0.5556 | 0 | 0 | 13/0/5/18 | 0.7222 | 0.2778 | 0.0000 | sludge-approval-bottleneck-candidate |
| `shigoto` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `sumai` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `tabi` | `role-decomposed-vertical` | 4 | 4 | 0 | 5 | 0.0000 | 0 | 0 | 6/0/1/7 | 0.8571 | 0.1429 | 0.0000 | sludge-approval-bottleneck-candidate |
| `yukkuri` | `work-decomposed-creative-ka` | 4 | 0 | 4 | 2 | 1.0000 | 0 | 0 | 9/3/0/12 | 0.7500 | 0.0000 | 0.2500 | sludge-approval-bottleneck-candidate, form-use-divergence-risk |

- **全社ゲート合計**: `autonomous=641`, `approval-required=249`, `voice-required=36`, `blocked=85`, `gatedTotal=370` (`aRatio=0.6730`, `bRatio=0.2297`, `vRatio=0.0973`)
- **契約既定値の認識論的ステータス**:
  - `coordinationOverheadPerActive = 0.18` → **`contract-default-unmeasured`** (`empiricalPrimaryMeasurement=false`, perBusinessMeasured=0/27)
  - `settleWindowDays = 14` → **`contract-default-unmeasured`** (`empiricalPrimaryMeasurement=false`, perBusinessMeasured=0/27)
- **注記**: ゲート比率は宣言された EDN ポリシー形状の指標であり、実際の承認待ち時間やシェーディング発生率の実測値ではない。意図的な安全境界（`oppai-fans` R18、`yukkuri/channel-truecrime` 実在人物、`hyakka` 読取専用、`dougaka` ガバナ制御）は削除対象ではない。

## Audit 2: Ostrom 8 制度設計原則カバレッジ（誠実評価）

集計: `evidenced-in-repo` = **2** / `partial-contract-only` = **3** / `missing-gap` = **3**（架空の 8/8 green なし）

| # | 原則 ID | 日本語 | 状態 | 観測証拠 | 正確なギャップ |
| ---: | --- | --- | --- | --- | --- |
| 1 | `clearly-defined-boundaries` | 明確な境界 | `evidenced-in-repo` | businesses.edn enumerates 27 businesses, 162 declared roles, and 85 explicit :business/roles-absent rationales. / fleet.edn enforces :awai.fleet/authority {:cross-business :blocked}. / network-effect-policy-ref bound on 39/39 growth/support/steward roles. | 5 authored roles have 0 explicit non-autonomous EDN capability gates (cloud-itonami/disk-maintainer, cloud-itonami/domain-steward, cloud-itonami/git-maintainer, club-shinshi/cast-member, club-shinshi/producer). / Upstream schema validator (kotoba-lang/yakuwari yakuwari.spec/validate) is referenced externally and not vendored locally. |
| 2 | `congruence-local-conditions` | 地域条件・費用便益の適合 | `partial-contract-only` | Six local decomposition kinds configured (actor-decomposed-tamaki, analysis-only-corpus, role-decomposed-program, role-decomposed-startup, role-decomposed-vertical, work-decomposed-creative-ka) with 79 authored role overrides. / businesses.edn :awai.businesses/wakuwaku-kizuna-contract records settle-window-days=14 and coordination-overhead-per-active=0.18. | settle-window-days (14) is a uniform contract default (contract-default-from-AWAI-5196-and-ADR-2606272100), not empirically calibrated per business. / coordination-overhead-per-active (0.18) is a uniform contract default (contract-default-from-AWAI-5196-and-ADR-2606272100), not empirically calibrated per business. / workforce.edn scales all role cadences by a single fleet-wide factor k=5.7 rather than per-business local demand measurements. |
| 3 | `collective-choice` | 集合的選択への参加 | `missing-gap` | businesses.edn :roles-absent requires written rationales so human reviewers can contest omissions. / All OSDK evaluations preserve proposalOnly=true and grantsAuthority=false. | No EDN schema or OSDK action defines collective-choice rule amendment, quorum, deliberation, or ratification by affected roles/members. / journal/proposals.edn currently contains 0 proposal records (comment header only). |
| 4 | `monitoring` | 監視・監査記録 | `partial-contract-only` | fleet.edn declares :awai.fleet/journal (journal/current.edn, journal/proposals.edn, rollover-at-bytes=4194304). / src/awai/loop.cljk defines observe for append-only tick accounting (incl. quiet ticks). / src/awai/registry.cljk defines ceiling-narrowings to expose runtime authority narrowing. / test/awai/etzhayyim_parity_test.cljk checks mirrored ActorSpec objective parity. | journal/current.edn is empty (0 bytes, 0 entries) — zero committed live monitoring observations. / journal/runs.edn is absent (no live dispatch run records observed in repo). / journal/README.md explicitly states DataLad/B2 rollover is not implemented yet. |
| 5 | `graduated-sanctions` | 段階的制裁 | `missing-gap` | fleet.edn enforces binary fail-closed capability decisions (:autonomous / :voice-required / :approval-required / :blocked) via strictest-of. | No graduated sanction ladder (warning -> throttle -> cooldown -> temporary suspension -> revocation -> reinstatement) exists in fleet.edn, businesses.edn, workforce.edn, or osdk/. / fleet.edn :queued-grace-ms (900000 ms) only reports stale queued runs and never applies graduated throttling or reaping. |
| 6 | `conflict-resolution` | 紛争解決メカニズム | `missing-gap` | src/awai/registry.cljk ceiling-narrowings reports role-vs-fleet disagreement without resolving underlying policy disputes. | No dispute-resolution, mediation, or appeal venue exists in-repo for cross-role conflicts (e.g. sales vs financial-chief, ad-placement vs ad-audience, marketer vs trust-safety) or contested :blocked holds. |
| 7 | `rights-to-organize` | 自治組織権の承認 | `partial-contract-only` | businesses.edn isolates etzhayyim under :business/organization "etzhayyim" (separate tenant from personal estate). / Creative -ka businesses decompose per work/channel steward with bespoke authored yakuwari/*.edn files. / Policy layer preserves non-lock-in / free withdrawal via ADR-2608090200 (ADR-2608090200) reference. | fleet.edn centralizes legal authority under one principal (AWAI Network, L.L.C.) with no in-repo local charter recognition rule for member-organized subgroups. / No executable exit-with-data federation protocol exists in app-yakuwari EDN definitions. |
| 8 | `nested-enterprises` | 入れ子型統治 | `evidenced-in-repo` | L1 workspace/library layer: resources/repository-rules.edn delegates domain truth to kotoba-lang/yakuwari. / Cross-ontology layer: osdk/constants.mts CROSS_ONTOLOGY_LINKS binds Business to gov.RepositoryAnchor and oac.SekaiShushuDomain. / L2 fleet layer (fleet.edn :global-wip=6 & :capability-ceiling) nests above L3 businesses (businesses.edn, 27 units) and L4 roles (yakuwari/*.edn + workforce.edn, 162 roles). | Cross-repo links to app-moyoshi (ADR-2606272100) are contract-bound-local-only (liveCrossRepoRpc=false) without automated multi-layer reconciliation receipts. |

## Audit 4: Motivational Crowding-Out 評価コントロール（Gneezy & Rustichini 2000 / Bowles 2016 / `ADR-0022` / G8）

| Case ID | 極性 | 判定 | リスク | 違反コード |
| --- | --- | --- | --- | --- |
| `pos-normative-gratitude-free-exit` | `positive-control` | `admitted-non-crowding` | `low` (0) | — |
| `neg-late-fine-replacing-norm` | `negative-control` | `flagged-crowding-out-risk` | `critical` (60) | `PRICED_FINE_REPLACING_NORM`, `SOCIAL_NORM_REPLACED_BY_PRICE` |
| `neg-referral-bounty` | `negative-control` | `flagged-crowding-out-risk` | `critical` (35) | `REFERRAL_BOUNTY_CROWDING_OUT` |
| `neg-paid-endorsement` | `negative-control` | `flagged-crowding-out-risk` | `critical` (30) | `PAID_ENDORSEMENT_CROWDING_OUT` |
| `neg-punitive-leaderboard-g8` | `negative-control` | `flagged-crowding-out-risk` | `critical` (70) | `PUNITIVE_LEADERBOARD_G8`, `WELLBEING_REWARD_COUPLING_G8` |

## Audit 5: `JUN-1848` 構造化契約見直し提案（Facts / Hypotheses 分離・変更権限なし）

| Proposal ID | カテゴリ | 対象 | Facts / Hyp | `grantsPerm` | `auth / stop&audit` | `requiresOwner` |
| --- | --- | --- | :---: | :---: | :---: | :---: |
| `jun1848-01-club-shinshi-ceiling-form-use-gap` | `protection-gap` | `fleet.edn + yakuwari/club-shinshi.edn` | 3 / 2 | `false` | `true` / `true` | `true` |
| `jun1848-02-zero-gate-authored-roles` | `protection-gap` | `yakuwari/cloud-itonami.edn + yakuwari/club-shinshi.edn` | 2 / 1 | `false` | `true` / `true` | `true` |
| `jun1848-03-approval-friction-delegation-review` | `over-confirmation-review` | `workforce.edn + businesses.edn (approval-heavy businesses)` | 3 / 2 | `false` | `true` / `true` | `true` |
| `jun1848-04-empty-journal-monitoring-gap` | `epistemic-gap` | `journal/current.edn + journal/proposals.edn + journal/README.md` | 3 / 1 | `false` | `true` / `true` | `false` |
| `jun1848-05-ostrom-missing-institutional-rules` | `institutional-gap` | `fleet.edn + osdk/ (additive institutional contracts)` | 2 / 1 | `false` | `true` / `true` | `true` |
| `jun1848-06-profiles-runners-cadence-divergence` | `ossified-constraint` | `profiles.edn + workforce.edn` | 2 / 1 | `false` | `true` / `true` | `true` |
| `jun1848-07-unmeasured-contract-defaults` | `epistemic-gap` | `businesses.edn (:awai.businesses/wakuwaku-kizuna-contract)` | 2 / 1 | `false` | `true` / `true` | `false` |
