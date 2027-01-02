# Wave 3 レシート: `app-yakuwari` 未接続 21 ロール接続 & EDN 減衰/調整コスト契約既定値追記 (`AWAI-5198`)

- **Linear**: `AWAI-5198` (親 `AWAI-5197` / 原本台帳 `AWAI-5196` / `AWAI-4546`, Kotoba Labs)
- **Bot Item**: `1850` / **Handan Scope**: `codex:AWAI-5198`
- **Repository**: `network-awai/app-yakuwari` (branch `rd/wave3-yakuwari-gaps`, base `origin/main` `724a2ae58948cb37d46f871d2940252b67c60102`)
- **比較元レシート (Wave 2c)**: [wakuwaku-yakuwari-20270102.json](./wakuwaku-yakuwari-20270102.json) (SHA-256: `8062306d4a1512d8d920ec8aec0540fb5e995f8706929eb4628bdf56ad5d0dc7`)
- **機械可読レシート (Wave 3)**: [wakuwaku-yakuwari-wave3-20270102.json](./wakuwaku-yakuwari-wave3-20270102.json) (SHA-256: `05ece698d72198619b2484005b9a58bbd5274d02294de46b18d72a667a013cd1`)
- **権限不変条件**: `proposalOnly: true`, `grantsAuthority: false`, `dataEqualsAuthority: false`（Data != Authority）

## 認識論的誠実性・スキーマ設計（Epistemic Integrity & Schema Check）

1. **`src/awai/registry.cljk` スキーマ確認結果**: `registry.cljk` は `businesses.edn` のトップレベルキーを閉じず（`:awai.businesses/businesses` と `:awai.businesses/outward-roles` のみ参照）、既存の `AWAI-4555 #25`（`:awai.businesses/wellbecoming-network-effect`）の運用と整合する。外部リポジトリ `kotoba-lang/yakuwari` の `yakuwari.spec/validate` がローカル未配置のため、個別のロールマップに新規キーを増やすのではなく、`businesses.edn` のトップレベルに独立した検証済みメタデータマップ **`:awai.businesses/wakuwaku-kizuna-contract`** を追加した。`:awai.businesses/wellbecoming-network-effect`（`AWAI-4555 #25`）はバイト単位で無変更のまま保持している。
2. **契約既定値の出典明示（一次実証測定値ではない）**:
   - `:settle-window-days 14`（`app-moyoshi` / `ADR-2606272100`, `contract-bound-local-only`, `liveCrossRepoRpc: false`）
   - `:coordination-overhead-per-active 0.18`（`AWAI-5196`）
   - 両方とも `:provenance` / `:default-source` = **`contract-default-from-AWAI-5196-and-ADR-2606272100`**、`:empirical-primary-measurement false`、`:proposal-only true`、`:grants-authority false`、`:data-equals-authority false` として明示。
3. **既存 `:capabilities` 境界の完全保持**: 全 162 ロールの `:capabilities`（`:voice-required` / `:approval-required` / `:blocked`）は一切変更していない。`club-shinshi/cast-member` および `club-shinshi/producer` の `:content.publish :autonomous` 例外 2 件（`ADR-2608291800`）は変更せず、監査上の明示的例外として保持している。

## Before / After カバレッジ比較

| 指標 / ギャップコード | Before (`AWAI-5197` / `724a2ae`) | After (`AWAI-5198`) | 差分 |
| --- | ---: | ---: | ---: |
| Growth/Support/Steward ポリシー接続率 | **18 / 39** | **39 / 39** | **+21（未接続 0）** |
| `networkEffectPolicyRef` 接続（authored） | 15 | 36 | +21 |
| `networkEffectPolicyRef` 接続（実効） | 20 | 41 | +21 |
| `missing-policy-ref-on-authored-growth-support` | 12 | **0** | -12 |
| `missing-policy-ref-on-creative-steward` | 9 | **0** | -9 |
| `missing-edn-moyoshi-decay-window` | 1 | **0** | -1 |
| `missing-edn-coordination-overhead` | 1 | **0** | -1 |
| `autonomous-publish-capability` | 2 | **2** | 0（明示保持） |

## 変更対象 8 事業（21 ロール接続内訳）

| Business | 分解種別 | 対象ロール接続 (Before → After) | 接続ロール | 残存ギャップ |
| --- | --- | :---: | --- | --- |
| `club-shinshi` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | `autonomous-publish-capability` (2 件: `ADR-2608291800` 例外) |
| `net-babiniku` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | — |
| `net-kotobase` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | — |
| `network-isekai` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | — |
| `nexus-x402` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | — |
| `oppai-fans` | `role-decomposed-startup` | 0/2 → **2/2** | `marketer`, `supporter` | — |
| `mangaka` | `work-decomposed-creative-ka` | 0/5 → **5/5** | `work-yamainu`, `work-zankyo`, `work-halfgram`, `work-ghostmass`, `work-ghost-hacker` | — |
| `yukkuri` | `work-decomposed-creative-ka` | 0/4 → **4/4** | `channel-cyber`, `channel-anime`, `channel-truecrime`, `channel-pachinko` | — |

## 残存例外（意図的保持）

| ロール | ギャップコード | 根拠 / 境界 |
| --- | --- | --- |
| `club-shinshi/cast-member` | `autonomous-publish-capability` | `ADR-2608291800` — 自己申告フィクション（`shinshi.club` / キャラクター自身の `aozora.app`）専用パイプラインのみ。対外広報は `marketer`（`:voice-required`）に維持。 |
| `club-shinshi/producer` | `autonomous-publish-capability` | `ADR-2608291800` — 決定論的 `char-factory` のデビュー記録（`produce.cljs` で書き戻し確認）のみ。 |

## 検証結果・ダイジェスト

- **EDN パース + objective 1000 文字上限検査 (`bb`)**: 19 ファイル（`businesses.edn`, `workforce.edn`, `yakuwari/*.edn` 17 ファイル）すべて pass
- **`pnpm --dir osdk run verify-sdk`**: 21 SDK files + `ontology.json` byte-for-byte 一致（`f786d64f3e22019f56b995c9691783ff0e7789f13623d307bcf2e123952a79ec`）
- **`pnpm --dir osdk run typecheck`**: pass（`tsc --noEmit -p tsconfig.json`）
- **`pnpm --dir osdk run test`**: **9/9 pass**（2 suites: `osdk.test.mts` 3/3, `wakuwaku-kizuna-policy.test.mts` 6/6; EDN 既定値欠落ネガティブテスト含む）
- **`before auditDigest`**: `843674f5013e4e69014a5f31cc75584b09c9882549dfa44da2bad357710d8c1f`
- **`after auditDigest`**: `7d4c2c70656a8f8e177ce01e80941737d40358d7c8c464d206444a5cf2714f0d`
- **`wakuwaku-yakuwari-wave3-20270102.json` SHA-256**: `05ece698d72198619b2484005b9a58bbd5274d02294de46b18d72a667a013cd1`
