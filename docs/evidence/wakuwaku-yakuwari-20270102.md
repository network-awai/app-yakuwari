# Wave 2c レシート: `app-yakuwari` × `wakuwaku-kizuna-org` / `app-moyoshi` 契約接続 (`AWAI-5197`)

- **Linear**: `AWAI-5197` (親 `AWAI-5196` / `AWAI-4546`, Kotoba Labs)
- **Bot Item**: `1849` / **Handan Scope**: `codex:AWAI-5197`
- **Repository**: `network-awai/app-yakuwari` (base `origin/main` `43a78a5`, `AWAI-4555 #25` 含む)
- **追加モジュール**: `osdk/wakuwaku-kizuna-policy.mts` / `osdk/wakuwaku-kizuna-policy.test.mts`
- **機械可読レシート**: [wakuwaku-yakuwari-20270102.json](./wakuwaku-yakuwari-20270102.json)
- **権限不変条件**: `proposalOnly: true`, `grantsAuthority: false`, `dataEqualsAuthority: false`（Data != Authority）

## 認識論的誠実性（Epistemic Integrity）

1. `wakuwaku-kizuna-org` の 6 モチーフ（感動/共感創造・絆と顧客記憶・価値の可視化・既存活動支援・押し売りしない関係・現場/仲間の自発性、`network-awai/network-awai-apex#739` / `AWAI-5196`）はすべて **`external-concept-adaptation`**（`empiricalPrimaryMeasurement: false`）として明示。一次実証測定値ではない。
2. `network-awai/app-moyoshi`（正本リポジトリ `network-awai/actor-moyoshi`, `ADR-2606272100`）は **契約形状参照（`contract-bound-local-only`, `liveCrossRepoRpc: false`）** のみで、クロスリポジトリのライブ RPC は行わない。`settleWindowDays=14` は ADR が 1 日エポックの `settle-at = epoch + S` を定義しつつ普遍数値 `S` を固定していないため、ローカル契約形状の既定値として明記している。
3. `AWAI-4555 (#25)` の `awai.wellbecoming-network-effect.osdk.v1` ガードレールおよび既存 `yakuwari/*.edn` の `:capabilities` 境界（`:voice-required` / `:approval-required` / `:blocked`）は一切変更せず保持。

## 全体カバレッジ集計（実リポジトリ `businesses.edn` / `workforce.edn` / `yakuwari/*.edn` 監査）

| 指標 | 件数 |
| --- | ---: |
| 事業数（合計） | 27 |
| ├ `role-decomposed-startup` | 9 |
| ├ `role-decomposed-vertical` | 8 |
| ├ `work-decomposed-creative-ka` | 5 |
| ├ `role-decomposed-program` | 3 |
| ├ `actor-decomposed-tamaki` | 1 |
| └ `analysis-only-corpus` | 1 |
| 宣言ロール数 / 実効ロール数 | 162 / 162（欠損 0） |
| ├ Authored (`yakuwari/*.edn`) | 79 |
| └ Template-filled (`workforce.edn`) | 83 |
| 宣言済み不在 (`:business/roles-absent`) | 85 |
| ロール分類マッピング済み / 未マップ | 162 / 0 |
| ├ `infrastructure-craft` | 56 |
| ├ `governance-stewardship` | 49 |
| ├ `steward-memory` | 20 |
| ├ `role-cluster-support` | 19 |
| ├ `outreach-commerce` | 10 |
| └ `trust-safety` | 8 |
| `networkEffectPolicyRef` 接続（実効 / authored） | 20 / 15 |
| Growth/Support/Steward 対象接続率 | **18 / 39**（未接続 21） |
| `:capabilities` ゲート保持ロール数 | 157 / 162 |

## 事業別カバレッジ表（27 事業）

| Business | 分解種別 | 宣言 | Authored | Template | 不在 | 対象Ref接続 | Capゲート (v/a/b) | 検出ギャップ |
| --- | --- | ---: | ---: | ---: | ---: | :---: | :---: | --- |
| `animeka` | `work-decomposed-creative-ka` | 8 | 8 | 0 | 2 | 8/8 | v:8 a:16 b:0 | — |
| `app-aozora` | `role-decomposed-startup` | 8 | 5 | 3 | 1 | 2/2 | v:1 a:11 b:5 | — |
| `biyo` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `chuko-sha` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `cloud-itonami` | `role-decomposed-startup` | 12 | 5 | 7 | 0 | 2/2 | v:1 a:14 b:4 | — |
| `cloud-itonami-numbering` | `role-decomposed-program` | 8 | 1 | 7 | 2 | 1/1 | v:0 a:12 b:6 | — |
| `cloud-murakumo` | `role-decomposed-startup` | 12 | 3 | 9 | 0 | 2/2 | v:1 a:22 b:12 | — |
| `club-shinshi` | `role-decomposed-startup` | 12 | 9 | 3 | 0 | 0/2 | v:1 a:16 b:4 | `autonomous-publish-capability`, `missing-policy-ref-on-authored-growth-support` |
| `dougaka` | `work-decomposed-creative-ka` | 3 | 3 | 0 | 3 | 1/1 | v:1 a:4 b:4 | — |
| `etzhayyim` | `actor-decomposed-tamaki` | 6 | 6 | 0 | 4 | 0/0 | v:10 a:2 b:6 | — |
| `gameka` | `work-decomposed-creative-ka` | 2 | 2 | 0 | 2 | 2/2 | v:2 a:4 b:0 | — |
| `hyakka` | `analysis-only-corpus` | 1 | 1 | 0 | 8 | 0/0 | v:0 a:1 b:4 | — |
| `inshoku` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `kbb-migration` | `role-decomposed-program` | 3 | 0 | 3 | 6 | 0/0 | v:0 a:4 b:1 | — |
| `kekkon` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `kotobascript` | `role-decomposed-program` | 3 | 0 | 3 | 6 | 0/0 | v:0 a:4 b:1 | — |
| `manabi` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `mangaka` | `work-decomposed-creative-ka` | 5 | 5 | 0 | 3 | 0/5 | v:5 a:10 b:0 | `missing-policy-ref-on-creative-steward` |
| `net-babiniku` | `role-decomposed-startup` | 9 | 6 | 3 | 1 | 0/2 | v:0 a:15 b:4 | `missing-policy-ref-on-authored-growth-support` |
| `net-kotobase` | `role-decomposed-startup` | 9 | 6 | 3 | 1 | 0/2 | v:1 a:16 b:8 | `missing-policy-ref-on-authored-growth-support` |
| `network-isekai` | `role-decomposed-startup` | 8 | 5 | 3 | 1 | 0/2 | v:1 a:12 b:3 | `missing-policy-ref-on-authored-growth-support` |
| `nexus-x402` | `role-decomposed-startup` | 8 | 5 | 3 | 1 | 0/2 | v:1 a:16 b:10 | `missing-policy-ref-on-authored-growth-support` |
| `oppai-fans` | `role-decomposed-startup` | 9 | 5 | 4 | 2 | 0/2 | v:0 a:13 b:5 | `missing-policy-ref-on-authored-growth-support` |
| `shigoto` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `sumai` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `tabi` | `role-decomposed-vertical` | 4 | 0 | 4 | 5 | 0/0 | v:0 a:6 b:1 | — |
| `yukkuri` | `work-decomposed-creative-ka` | 4 | 4 | 0 | 2 | 0/4 | v:3 a:9 b:0 | `missing-policy-ref-on-creative-steward` |

## 検出されたギャップ（正直な棚卸し）

| コード | 件数 | 内容 |
| --- | ---: | --- |
| `missing-policy-ref-on-authored-growth-support` | 12 | 6 スタートアップ（`club-shinshi`, `net-babiniku`, `net-kotobase`, `network-isekai`, `nexus-x402`, `oppai-fans`）の authored `marketer` / `supporter` が `workforce.edn` テンプレートを上書きしており、`:yakuwari/network-effect-policy-ref` が欠落。 |
| `missing-policy-ref-on-creative-steward` | 9 | `mangaka`（5 作品）と `yukkuri`（4 チャンネル）の steward が `:yakuwari/network-effect-policy-ref` 未接続。 |
| `autonomous-publish-capability` | 2 | `club-shinshi/cast-member` と `club-shinshi/producer` が `:content.publish :autonomous` を宣言（ADR-2608291800 の自己申告フィクション / factory 例外として確認推奨）。 |
| `missing-edn-moyoshi-decay-window` | 1 | `yakuwari/*.edn` / `businesses.edn` 自体にはまだ `settleWindowDays` / `decayWindowDays` が未記述（現在は OSDK 契約層で fail-closed 強制）。 |
| `missing-edn-coordination-overhead` | 1 | `yakuwari/*.edn` / `businesses.edn` 自体にはまだ `coordinationOverheadPerActive`（`AWAI-5196`）が未記述（現在は OSDK 契約層で fail-closed 強制）。 |

## 検証結果・ダイジェスト

- **`pnpm --dir osdk run verify-sdk`**: 21 SDK files + `ontology.json` byte-for-byte 一致（`f786d64f3e22019f56b995c9691783ff0e7789f13623d307bcf2e123952a79ec`）
- **`pnpm --dir osdk run typecheck`**: pass（`tsc --noEmit -p tsconfig.json`）
- **`pnpm --dir osdk run test`**: **8/8 pass**（2 suites: `osdk.test.mts` 3/3, `wakuwaku-kizuna-policy.test.mts` 5/5; negative controls 24 ケースすべて fail-closed 拒否）
- **`npm test` (`.cljk` / `kbb`)**: 既存環境要因により失敗（`kotoba-lang/text` commit `73bdb13ae7a3d004b44bca08be03a3191157a38f` 未取得、および `org-babashka-nbb/lib/nbb_deps.js` での空白パス `/Volumes/Extreme SSD/...` 未クォート）。本 PR では `.cljk` / `.edn` を一切変更していない。
- **`auditDigest`**: `843674f5013e4e69014a5f31cc75584b09c9882549dfa44da2bad357710d8c1f`
- **`startupRole` evaluationDigest (`app-aozora/marketer`)**: `aa336ae3feba2d1fb3e7834d924246e479952e18f5af90070c74bec93b5c7b57`
- **`creativeKaSteward` evaluationDigest (`animeka/work-shiropico`)**: `20ef7221c88f207a41fe995762ade65a29c30e508063ed1edd5718d83b1edcf2`
- **`wakuwaku-yakuwari-20270102.json` SHA-256**: `8062306d4a1512d8d920ec8aec0540fb5e995f8706929eb4628bdf56ad5d0dc7`
