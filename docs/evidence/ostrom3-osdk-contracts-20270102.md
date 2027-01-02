# Wave 7b レシート: Ostrom 未整備 3 原則の追加 OSDK 契約（`AWAI-5225`）

- **Linear**: `AWAI-5225`（親 `AWAI-5219` / 原本台帳 `AWAI-5196`, Kotoba Labs）
- **Bot Item**: `1959` / **Handan Scope**: `codex:AWAI-5225`
- **Repository**: `network-awai/app-yakuwari`（branch `rd/wave7b-ostrom3-osdk`, base `origin/main` `da6c0ca6166c1ac5b100e86553928bfa0b2d9c0e` / PR #28）
- **契約モジュール**: [ostrom-governance-contracts.mts](../../osdk/ostrom-governance-contracts.mts)
- **テストスイート**: [ostrom-governance-contracts.test.mts](../../osdk/ostrom-governance-contracts.test.mts)
- **再現生成スクリプト**: [generate-ostrom3-evidence.mts](../../osdk/generate-ostrom3-evidence.mts)（`node osdk/generate-ostrom3-evidence.mts`）
- **機械可読レシート**: [ostrom3-osdk-contracts-20270102.json](./ostrom3-osdk-contracts-20270102.json)
- **権限・安全不変条件**:
  - `proposalOnly: true` / `grantsAuthority: false` / `dataEqualsAuthority: false`
  - 実権限・ルール発効は OSDK 外での `requiresOwner: true` 承認を要する
  - `fleet.edn :cross-business :blocked` 維持（事業横断エスカレーション禁止）
  - `ADR-0093` 秘密情報非混入 / `AWAI-4546`（`ADR-2611071400` G2/G3/G8）人間ウェルビーイング減速の制裁除外 / `ADR-0022` 金銭罰禁止
- **厳格追加変更**: EDN（`businesses.edn`, `fleet.edn`, `workforce.edn`, `yakuwari/*.edn`）、`osdk/wakuwaku-kizuna-policy.mts`、`osdk/implicit-contract-audit.mts` は一切変更せず。

## ダイジェスト & 検証サマリ

| 項目 | 値 |
| --- | --- |
| PR #28 `auditDigest`（基準値・照合一致） | `c752eb71c856603129e1baedeec72570ec8c19bcd002dfe9b2e5dc6ce08a17ac` |
| `postContractAuditDigest`（Wave 7b） | `7dab0205b447d547445ead18bce936783d6e501225ebd661957e392385564e12` |
| `ostrom3-osdk-contracts-20270102.json` SHA-256 | `695f3b26d9f766dc140e1c4880f85b17c3667123d06b7d493876f0dab0d09ee0` |
| SDK verify (`verify-sdk`) | 21 SDK files + `ontology.json` byte-for-byte（`f786d64f3e22019f56b995c9691783ff0e7789f13623d307bcf2e123952a79ec`） |
| `typecheck` / `test` | `tsc --noEmit -p tsconfig.json` pass / **21/21 pass**（8 suites: `implicit-contract-audit` 5, `osdk` 3, `ostrom-governance-contracts` 7, `wakuwaku-kizuna-policy` 6） |
| 再現性確認 | 2 回連続実行で `ostrom3-osdk-contracts-20270102.json` の SHA-256 が完全一致 |

## Ostrom 8 原則 Before / After 誠実評価（G10 認識論的分離）

`contract-defined-in-osdk`（純粋 TypeScript 契約定義済み）と `live-enacted-in-edn-and-journal`（EDN スキーマおよび実運用ジャーナル記録済み）を厳格に分離する。**ライブ運用実績は引き続き 0 件**であり、欠落を緑化・水増ししない。

- **PR #28 基準集計**: `evidenced-in-repo = 2` / `partial-contract-only = 3` / `missing-gap = 3`
- **Wave 7b OSDK 契約追加**: **3 原則**（`#3 collective-choice`, `#5 graduated-sanctions`, `#6 conflict-resolution` → `contract-defined-in-osdk`）
- **Wave 7b 実運用反映（EDN + Journal）**: **0 件**（`journal/current.edn = 0 entries`, `journal/proposals.edn = 0 entries`, `journal/runs.edn = false`）
- **実運用ベース誠実集計（変更なし）**: `evidenced-in-repo = 2` / `partial-contract-only = 3` / `missing-gap = 3`

| # | 原則 ID | 日本語 | PR #28 状態 | OSDK 契約状態 (Wave 7b) | 実運用反映状態 (EDN/Journal) | Live 件数 | 誠実な残ギャップ |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 1 | `clearly-defined-boundaries` | 明確な境界 | `evidenced-in-repo` | `not-added-in-wave7b` | `existing-repo-baseline` | 0 | 5 authored roles have 0 explicit non-autonomous EDN gates / external upstream validator not vendored |
| 2 | `congruence-local-conditions` | 地域条件・費用便益の適合 | `partial-contract-only` | `not-added-in-wave7b` | `existing-repo-baseline` | 0 | `settle-window-days=14` / `coordination-overhead=0.18` / `k=5.7` are uniform defaults (not per-business empirical) |
| 3 | `collective-choice` | 集合的選択への参加 | `missing-gap` | **`contract-defined-in-osdk`** (`evaluateCollectiveChoiceTransition`) | **`not-enacted-0-live-records`** | **0** | EDN collective-choice schema=`false`; `journal/proposals.edn` entries=0（OSDK 外でのオーナー発効待ち） |
| 4 | `monitoring` | 監視・監査記録 | `partial-contract-only` | `not-added-in-wave7b` | `existing-repo-baseline` | 0 | `journal/current.edn` empty (0 entries) / `journal/runs.edn` absent / rollover not implemented |
| 5 | `graduated-sanctions` | 段階的制裁 | `missing-gap` | **`contract-defined-in-osdk`** (`evaluateGraduatedSanction`) | **`not-enacted-0-live-records`** | **0** | EDN sanction ladder=`false`; `journal/current.edn` entries=0; `fleet.edn :queued-grace-ms` (`900000` ms) は報告専用 |
| 6 | `conflict-resolution` | 紛争解決メカニズム | `missing-gap` | **`contract-defined-in-osdk`** (`evaluateDisputeTransition`) | **`not-enacted-0-live-records`** | **0** | EDN dispute-resolution venue=`false`; `journal/current.edn` entries=0 |
| 7 | `rights-to-organize` | 自治組織権の承認 | `partial-contract-only` | `not-added-in-wave7b` | `existing-repo-baseline` | 0 | 単一法的プリンシパル下でのサブグループ憲章承認ルール・実行可能 exit-with-data 規約が未整備 |
| 8 | `nested-enterprises` | 入れ子型統治 | `evidenced-in-repo` | `not-added-in-wave7b` | `existing-repo-baseline` | 0 | `app-moyoshi` 連携は `contract-bound-local-only`（`liveCrossRepoRpc=false`） |

## 実装契約と参照評価コントロール

### 3 契約の概要

1. **#3 `collective-choice` (`evaluateCollectiveChoiceTransition`)**:
   - 状態遷移: `draft -> deliberation -> quorum-check -> ratified-proposal | rejected | withdrawn`（終端状態からの逆戻りは fail-closed）
   - 対象ロール限定クォーラム（無関係ロールの投票は `excludedUninvolvedVoters` に記録し集計から除外）、提案者単独の自己承認ブロック（`SELF_RATIFICATION_BLOCKED` / `minDistinctApprovers >= 2`）、反対意見（`dissentNotes`）の保存、`ratified-proposal` でも `requiresOwner: true`・`proposal-only-pending-owner-enactment` を強制。
2. **#5 `graduated-sanctions` (`evaluateGraduatedSanction`)**:
   - 6 段階ラダー: `none -> warning -> throttle -> cooldown -> temporary-suspension -> revocation -> reinstatement`
   - 減衰窓（既定 7 日）・重大度重み付き判定、軽微違反の即時 `revocation` ブロック（`MINOR_OFFENSE_INSTANT_REVOCATION_BLOCKED`）、`critical-security` 例外バイパスは明示理由必須、`reinstatement` は改善検証済み + クールダウン経過必須、`fleet.edn :queued-grace-ms`（`900000` ms）は情報提供の `warning`/`throttle` 提案のみ（`autoReapPermitted: false`）。
   - `AWAI-4546` G2/G3/G8 人間ウェルビーイング減速（休息・回復・比較ランク）と金銭罰（Gneezy & Rustichini 2000）を制裁ラダーから fail-closed で除外。
3. **#6 `conflict-resolution` (`evaluateDisputeTransition`)**:
   - 状態遷移: `filed -> triaged -> mediation -> determination-proposed -> appealed -> closed-resolved | closed-unresolved`
   - PR #28 指摘の具体対立ペアをカタログ化: `sales-vs-financial-chief`、`ad-placement-vs-ad-audience`、`marketer-vs-trust-safety`、`contested-blocked-hold`、`contested-ceiling-narrowing`。
   - 利害当事者・関連ロールの仲裁/調停就任を厳格忌避（`CONFLICTED_PARTY_RECUSAL_VIOLATION`）、有期限不服申立窓（既定 7 日）、連鎖 `auditTrailDigest` による監査証跡保存。

### リファレンス評価ダイジェスト（7 ケース）

| Case ID | 極性 | `ok` | `receiptDigest` |
| --- | --- | :---: | --- |
| `collective-choice-pos-ratified-proposal` | `positive-control` | `true` | `a93f9951dc7532e14e86cd9f0d8c74b42d7eab0f99358121ab27edeb2b4e3ec6` |
| `collective-choice-neg-self-ratification` | `negative-control` | `false` | `07d9cacf1f5409a12dacfb076326d89690d1a5d99ac934f750e98ca0ea83257e` |
| `graduated-sanctions-pos-stale-queue-warning` | `positive-control` | `true` | `d7495f22278a9d83c31fb60071cd87a637f5bd355198e60761474e770b42f8d3` |
| `graduated-sanctions-neg-minor-instant-revocation` | `negative-control` | `false` | `7b65c26b9399589f0734feb49657b94ce78342ea5b32038da63766f81e7791aa` |
| `graduated-sanctions-neg-g8-wellbecoming-slowdown` | `negative-control` | `false` | `e7b6a677ad42527a24c9702f375148cce4df3a14b3926199c6b381f50a02e731` |
| `conflict-resolution-pos-sales-vs-fin-appealed` | `positive-control` | `true` | `e99ca636f54147b12881ba8c54c3cbb55dd4b625e168761e2d9252378d32f599` |
| `conflict-resolution-neg-conflicted-self-adjudication` | `negative-control` | `false` | `a492c6ba4b8e504155842f14875d8aeac07f9e007240a38f721ae26177dbd153` |

## 残課題（Honest Remaining Items）

1. 本 PR は OSDK 契約層（`osdk/`）のみを追加しており、EDN 定義（`fleet.edn`, `businesses.edn`, `yakuwari/*.edn`）への組み込みは `requiresOwner: true` として未実施。
2. `journal/current.edn`（0 entries）・`journal/proposals.edn`（0 entries）・`journal/runs.edn`（不在）は依然空であり、実運用に基づく監査・制裁・紛争解決・集合的選択のライブ証拠は 0 件。
3. `kbb`（`.cljk`）のパス空白に関する既存環境制約は本タスク範囲外のため未変更。
