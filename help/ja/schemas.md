---
layout: layout.njk
title: JSONスキーマ
---

このセクションでは、Weaveプロジェクトファイルの構造について概説します。

### プロジェクトメタデータ

エクスポートされたJSONファイルのルートオブジェクトです。

| プロパティ | 型 | 説明 |
| :--- | :--- | :--- |
| `projectName` | `string` | プロジェクト名。 |
| `description` | `string` | エクスペリエンスの簡単な概要。 |
| `accessCode` | `string` | プロジェクトアクセス用のオプションのパスワード/コード。 |
| `authors` | `string` | クリエイターのクレジットまたはスタジオ名。 |
| `acts` | `Act[]` | 主要な構成（Acts > Scenes > Nodes）。 |
| `selectedActId` | `string` | デフォルトで読み込むActのID。 |
| `projectScheduleType` | `string` | 'User initiated'（ユーザー開始）、'Specified times'（指定時刻）、または 'Recurring'（定期）。 |
| `projectTimezone` | `string` | 指定時刻や定期イベントに使用するデフォルトのIANAタイムゾーン識別子（例: 'America/New_York'）。 |
| `projectLanguages` | `string[]` | サポートされているロケールコードのリスト（例: 'en-US', 'es-419'）。 |
| `projectCCEnabled` | `boolean` | クローズドキャプション（字幕）の解析がグローバルに有効かどうか。 |
| `projectCharactersEnabled` | `boolean` | VTTキャラクターシミュレーションのメタデータがグローバルに有効かどうか。 |
| `projectCharacters` | `Character[]` | キャラクター識別子、ディレクトリ、名前の設定定義。 |
| `interfaceColors` | `object` | プレイヤーUIのグローバルテーマ設定。 |
| `localProjectDirectory` | `string` | プロジェクトファイルがローカルに保存されているOSパス。 |
| `projectTypography` | `object` | プロジェクトのデフォルトフォントファミリーとウェイト。 |
| `schemaVersion` | `string` | 技術的なスキーマバージョン（例: '2026.05.19'）。 |
| `version` | `string` | ビルドバージョン識別子（YY.MM.DD.HH.mm）。 |

### Actスキーマ

Act（幕）は、最上位の物語セグメントです。

| プロパティ | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | `uuid` | Actの一意の識別子。 |
| `name` | `string` | Actの表示名。 |
| `displayImage` | `string` | Act遷移時の背景画像。 |
| `scenes` | `Scene[]` | このActに含まれるインタラクティブなシーン。 |

### Sceneスキーマ

Scene（シーン）は、物語ノードのグループを整理し、環境コンテキストを定義します。

| プロパティ | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | `uuid` | シーンの一意の識別子。 |
| `name` | `string` | シーンの表示名。 |
| `displayImage` | `string` | デフォルトの背景メディア（画像/動画）。 |
| `backgroundLoop` | `string` | シーンの環境音トラック。 |
| `fadeInEnabled` | `boolean` | シーン開始時にフェードインするかどうか。 |
| `fadeOutEnabled` | `boolean` | シーン終了時にフェードアウトするかどうか。 |
| `nodes` | `Node[]` | このシーン内の物語ステップ。 |

### Nodeスキーマ

オーディオを再生し、ルーティングを処理する基本的な物語ユニットです。

| プロパティ | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | `uuid` | ノードの一意の識別子。 |
| `title` | `string` | ノードの表示名。 |
| `code` | `string` | 短い参照コード（例: A1-01）。 |
| `description` | `string` | ディレクターのメモまたはシーンの説明。 |
| `duration` | `number` | ノードの合計時間（秒）。 |
| `audioFile` | `string` | デフォルトのオーディオファイルへのパス。 |
| `audioFileLength` | `number` | オーディオファイルの長さ（秒）。 |
| `audioHold` | `number` | オーディオ終了後、ルーティングまでの待機時間（ミリ秒）。 |
| `backgroundVolume` | `number` | 背景オーディオの0〜100の音量スケール。 |
| `routingType` | `string` | 'Assign Node'、'Buttons'、または 'Variable'。 |
| `routingConfig` | `object` | 型固有の設定（例: ボタンリスト）。 |
| `audioFiles` | `object` | ローカライズされたオーディオファイルのオーバーライド（locale-key: path）。 |
| `displayImages`| `object` | ローカライズされた画像のオーバーライド。 |

### インターフェースカラー

モバイルプレビューの視覚テーマを制御します。

| プロパティ | デフォルト | 目的 |
| :--- | :--- | :--- |
| `background` | `#09090b` | メイン画面の背景色。 |
| `highlights` | `#00E5FF` | プログレスバーおよびアクティブ状態の色。 |
| `headings` | `#FFFFFF` | タイトルおよび重要なテキストの色。 |
| `text` | `#A1A1AA` | 二次的なテキストおよびステータス情報の色。 |

### グローバルボタンのスタイル設定

エクスペリエンス内のすべての選択ボタンで共有されるスタイルです。

| プロパティ | 型 | デフォルト |
| :--- | :--- | :--- |
| `bgHex` | `string` | 背景色。 |
| `labelHex` | `string` | テキストの色。 |
| `borderHex` | `string` | 枠線の色。 |
| `borderWidth` | `number` | 枠線の幅（ピクセル）。 |
| `borderRadius` | `number` | 角丸の半径（ピクセル）。 |
| `padding` | `string` | CSSのパディング値（例: "16px 24px"）。 |
| `fontSize` | `string` | フォントサイズ（例: "14px"）。 |

### バージョン履歴

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Schema v26.05.28.04.15 (最新)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
定期スケジュールや指定スケジュールを利用するエクスペリエンスのために、カスタムIANAタイムゾーン（America/New_Yorkなど）を保持するルートプロパティ `projectTimezone` を導入しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Schema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ルーティング設定パラメータ `waitForUserInput` を導入しました。これにより、メインのメディアアセットの再生が終了しても、明示的なユーザー操作が行われるまでノードの実行を無期限に一時停止できるようになりました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Schema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ルート設定に `projectPhotoConfig` を導入し、画像のキャプチャ優先順位、JPEG圧縮アルゴリズム、出力ピクセルサイズのパラメータを処理できるようにしました。カメラの状態を制御し、キャプチャ後にユーザーをルーティングする新しい `routingType: 'Photo'` を追加しました。また、後続のノードで `displayRecentNodePhotoId` 参照を活用し、以前キャプチャした画像をターゲットシーンに描画する動的表示サーフェスのオプションを追加しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Schema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
グローバルに `projectBarcodes` を導入し、ノードの `routingType` 配列に `Barcode` を追加、さらにバーコードルーティングの制約を追加しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Schema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`prelude` 標準Act設定を導入し、ノードの `routingType` 配列に `Wait for Scheduled Run` を追加しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Schema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
物理的なインスタレーション用のテレメトリマッピング（`projectGeofences`、`projectIBeacons`、`projectIBeaconUUID`）を導入し、ジオフェンスおよびiBeaconの評価状態を正式にサポートするようにノード定義を拡張しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Schema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
プロジェクトレベルのクローズドキャプションサポート（`projectCCEnabled`）と、ノードレベルのオーディオVTTファイル参照（`audioVttFile`、`audioVttFiles`）を導入しました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Schema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`projectTypography` スキーマを拡張し、インターフェースの `headings` 用の専用スタイルマッピングを導入しました。完全な後方互換性を維持しています。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Schema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`localProjectDirectory` および `projectTypography` 設定を導入しました。この更新により、エディタはプロジェクトアセットの物理的な保存パスを追跡できるようになり、エクスペリエンス全体で使用されるフォントファミリーとウェイトを詳細に制御できるようになりました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Schema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`End` ルーティングタイプを導入しました。`End` オプションはエクスペリエンスの流れを停止し、後続のノードが実行されないようにします。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Schema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
状態管理を拡張しました。"Assign Node" イベントの `routingConfig` 内に `variableName` および `variableValue` フィールドを導入し、ターゲットシーンへの遷移中にノードがグローバル変数を設定できるようにしました。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Schema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ルーティングモデルを簡素化しました。より焦点を絞った信頼性の高いワークフローを維持するため、実験的な 'Link to External' および 'End Sequence' 型を削除しました。すべてのノードは、明示的に別のノードへつながるか、ボタンによるユーザー操作を待機する必要があります。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Schema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
インラインスキーマ定義。コアJSONスキーマ（`/public/schemas/`）をリファクタリングし、`$defs` や `$ref` を使用する代わりに、インラインで完全にネストされた定義（Acts > Scenes > Nodes）を提供するようにしました。これにより、スキーマ構文が概念的な階層とより密接に一致し、抽象化が排除されるため、解析および検証ワークフローが容易になります。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Schema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
完全にネストされた階層への主要なアーキテクチャの移行。物語ノードはシーン内に直接含まれ、シーンはAct内に含まれるようになりました。これにより、関係の整合性が維持され、複雑なプロジェクトの解析が簡素化されます。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Schema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ノード表示メディアおよびNodeButtonラベルの多言語サポート（ローカライゼーション）の拡張。ローカライズされたアセットがない場合にデフォルト言語に戻るフォールバックロジックが含まれています。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
プロジェクトバックアップメタデータ（`interfaceColors`、`projectButtonStyling`、`projectIcon`）および動的な物語ルーティングタイプのサポートを追加しました。古いバージョンからの自動アップグレードパスが含まれています。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
統合されたヘルプサイトサポート、カスタムボタンのスタイル設定、および動的な変数ベースのルーティングマッピングを備えた、最初の本番環境対応スキーマです。
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
条件付きの物語フローのための `routingType: 'Variable'` および `variableMappings` 設定を導入しました。
</details>