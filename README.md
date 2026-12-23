# Vuetify UI Toolkit

再利用可能なVueコンポーネントとcomposableをまとめたライブラリーです。Vue 3とVuetify 4は利用側アプリで用意してください。

## インストール

```sh
npm config set @hiro-ao:registry https://npm.pkg.github.com
npm login --scope=@hiro-ao --auth-type=legacy --registry=https://npm.pkg.github.com
npm install @hiro-ao/vuetify-ui-toolkit
```

GitHub Packagesからインストールするには、`read:packages`権限のあるGitHub Personal Access Token (classic) で認証してください。トークンはnpmのユーザー設定に保存し、リポジトリにはコミットしないでください。利用者には対象パッケージへのアクセス権も必要です。

## Nuxtでの利用

Nuxtアプリでも通常のnpmパッケージとしてインストールします。Vuetify 4のNuxtモジュールなど、Vuetifyのセットアップは別途必要です。Vuetifyをすでに導入済みなら、Vuetifyやアイコンフォントを重ねてインストールする必要はありません。

```sh
npm install @hiro-ao/vuetify-ui-toolkit
```

Vuetify用NuxtモジュールがVuetifyのスタイルを自動で読み込む構成なら、`vuetify/styles`を追加する必要はありません。ライブラリーのスタイルは読み込んでください。

```ts
export default defineNuxtConfig({
  css: ['@hiro-ao/vuetify-ui-toolkit/style.css'],
});
```

Vuetify用Nuxtモジュールでスタイルの自動読み込みを無効にしている場合に限り、`vuetify/styles`を`css`に追加してください。

`plugins/vuetify-ui-toolkit.ts`を作成し、Vueアプリにプラグインを登録します。Nuxtが`plugins/`内のプラグインを自動読み込みするため、`nuxt.config.ts`への登録は不要です。

```ts
import { VuetifyUiToolkit } from '@hiro-ao/vuetify-ui-toolkit';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VuetifyUiToolkit);
});
```

これで`UiBtn`、`UiTabs`、フォームコンポーネントと`v-ascii`がグローバル登録されます。コンポーネントはテンプレートから利用できます。

```vue
<script setup lang="ts">
import { ref } from 'vue';

const postcode = ref('');
</script>

<template>
  <ui-btn>保存</ui-btn>
  <ui-form-postcode-field v-model="postcode" />
</template>
```

`UiBtn`を別名で登録する場合は、`withDefaultsName`でVuetify defaultsの参照名を設定できます。

```ts
import {
  UiBtn,
  VuetifyUiToolkit,
  withDefaultsName,
} from '@hiro-ao/vuetify-ui-toolkit';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VuetifyUiToolkit);
  nuxtApp.vueApp.component(
    'UiBtnAccept',
    withDefaultsName(UiBtn, 'UiBtnAccept'),
  );
});
```

この場合、Vuetifyの設定に`UiBtnAccept`のdefaultsを追加できます。

```ts
createVuetify({
  defaults: {
    UiBtnAccept: {
      color: 'success',
    },
  },
});
```

Vuetifyの標準アイコンセットはMDIですが、Vuetify本体にアイコンフォントファイルが含まれているわけではありません。Vuetify用NuxtモジュールがMDIフォントとCSSを設定しているなら追加設定は不要です。設定していない場合は`@mdi/font`をインストールしてCSSを読み込み、Vuetifyのアイコンセットを`mdi`に設定してください。別のアイコンセットを利用している場合は、MDIアイコンを使用するフォームのアイコン表示がそのままでは一致しないことがあります。

## 公開

先にリリース対象の変更をコミットしてください。`npm version`は作業ツリーがcleanでないと失敗します。変更をコミットした後、`npm version patch`でバージョン更新用コミットと`v*`タグを作成し、pushすると、GitHub Actionsが型チェック・ビルドを実行してGitHub Packagesへ公開します。

```sh
npm version patch
git push --follow-tags
```

minor/majorリリースでは`npm version minor`または`npm version major`を使います。ワークフローは`v*`タグのpushで起動し、`GITHUB_TOKEN`には`packages: write`権限を設定しています。

GitHub Packagesのパッケージ設定で、VisibilityがPrivateになっていることを確認してください。

## Playground

リポジトリをcloneした後、依存をインストールしてサンプルページを起動します。

```sh
npm install
npm run dev
```

ローカルのコンポーネントを操作できるページが `http://localhost:5173` で開きます。静的ページのビルドは `npm run build:playground` です。

Vuetifyのプラグインとスタイルをアプリに設定し、ライブラリーのスタイルを読み込みます。

```ts
import { createApp } from 'vue';
import { createVuetify } from 'vuetify';
import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';
import '@hiro-ao/vuetify-ui-toolkit/style.css';
import { VuetifyUiToolkit } from '@hiro-ao/vuetify-ui-toolkit';
import App from './App.vue';

createApp(App)
  .use(createVuetify({ icons: { defaultSet: 'mdi' } }))
  .use(VuetifyUiToolkit)
  .mount('#app');
```

フォームのバリデーションアイコンにはMaterial Design Iconsを使用します。Vuetify側ですでにMDIフォントを読み込んでいる場合、CSSを重複してimportする必要はありません。未設定の場合は利用側で`@mdi/font`のCSSを読み込み、Vuetifyのアイコンセットを`mdi`に設定してください。

`app.use(VuetifyUiToolkit)`を使うと、`v-ascii`ディレクティブもグローバル登録されます。全角ASCII入力を半角に変換します。プラグインを使わない場合は、個別に登録できます。

```ts
import { asciiDirective } from '@hiro-ao/vuetify-ui-toolkit';

app.directive('ascii', asciiDirective);
```

プラグインを使わず、必要なコンポーネントだけを登録することもできます。

```ts
import { UiBtn, UiTabs, useValidation } from '@hiro-ao/vuetify-ui-toolkit';
```

## APIフォーム送信

`useApiForm`は通信ライブラリーに依存しません。Eden Treatyのエンドポイント関数を`request`に直接渡せます。フォーム値はそのままエンドポイントへ送るため、フィールド名をAPIのリクエストボディに合わせ、値の検証はサーバー側で行ってください。戻り値の`{ data, error }`は自動で処理され、成功時は`data`が`onSuccess`へ渡されます。Precognition時は同じエンドポイントを呼び出し、`fetch.headers`に`Precognition`と`Precognition-Validate-Only`を追加します。

```ts
const { serverErrors, handleSubmit, handlePrecognition } = useApiForm({
  request: $api.shops.post,
  onSuccess: () => {
    navigateTo('/dashboard');
  },
});
```

Precognition対象のフィールドには`validate: ['precognition']`を指定します。既定ではフィールドからフォーカスが外れたときにリクエストし、`sync_option`で入力後のdebounceにも変更できます。フォームには`handlePrecognition`と`serverErrors`を渡してください。

```ts
const schema = {
  subdomain: {
    validate: ['required', 'precognition'],
    sync_option: {
      precognition: {
        trigger: 'debounce',
        debounce_ms: 500,
      },
    },
  },
};
```

```vue
<UiForm
  :schema="schema"
  :server-errors="serverErrors"
  :on-precognition="handlePrecognition"
  @submit="handleSubmit"
/>
```

Eden Treaty以外のクライアントでは、従来どおり`request(data, options)`で送信処理を渡せます。Precognition時の`options`には`validateField`と、上記のヘッダーを含む`fetch`が渡されます。バリデーションエラーは`error.response.data.errors`、Eden Treatyの`error.value.errors`、またはエラー本体の`errors`から読み取ります。いずれも`Record<string, string | string[]>`形式が必要です。異なる形式の場合は`getValidationErrors`で変換してください。

標準の形式として認識されないエラーは`handleSubmit`から呼び出し元へ伝播します。

## フォームスキーマ

`UiForm`はsnake_caseのフォーム設定を受け取り、フィールドごとに独立したバリデーションルールへ変換します。`validate_hidden`には、メッセージを非表示にするルール名を配列で指定します。`sync_option`は対象フィールド・ルールにのみ適用されます。

送信ボタンだけを変更する場合は、`submit-button`名前付きスロットを使います。フィールドは既定のまま表示され、スロットには送信処理の`handleSubmit`とフォームの`isValid`が渡されます。`isValid`を使って、バリデーションエラーがある間ボタンを無効化できます。スロット内のボタンから`handleSubmit`を呼ぶと通常どおり`submit`イベントが発火し、スロットを指定しない場合は既定の「送信する」ボタンが表示されます。

```vue
<UiForm :schema="schema" @submit="handleSubmit">
  <template #submit-button="{ handleSubmit: submitForm, isValid }">
    <UiBtn color="primary" :disabled="!isValid" @click="submitForm">
      登録する
    </UiBtn>
  </template>
</UiForm>
```

`UiForm`は`validate-on="lazy"`のため、全フィールドのバリデーション状態が確定して有効になるまでは`isValid`がfalseです。そのため上記の例では、未入力・未検証の間もボタンが無効になります。

```ts
const schema = {
  name: {
    label: '名前',
    type: 'text',
    autocomplete: 'name',
    helper_message: '2文字以上で入力してください',
    default_value: '',
    validate: [
      'required',
      'max:255',
      {
        available: async (value: string) => value.length >= 2,
      },
    ],
    validate_message: {
      required: '必須項目です',
      'max:255': '255文字以下で入力してください',
      available: 'この名前は使用できません',
    },
    validate_success_message: {
      available: '入力できます',
    },
    sync_option: {
      available: {
        trigger: 'debounce',
        debounce_ms: 500,
      },
    },
    validate_hidden: ['max:255', 'available'],
  },
};
```

使用できる組み込みルールは`required`、`string`、`min:n`、`max:n`、`size:n`、`email`、`postcode`、`digits:n`、`numeric`、`same:field`です。独自ルールは`validate`配列内に名前と関数のオブジェクトで指定できます。

文字列フィールドは既定で前後の空白を削除します。`v-model.trim`と同様に、入力値の更新時に空白が除去されます。空白を保持する場合はフィールド設定で`trim: false`を指定します。

```ts
const schema = {
  name: {
    label: '名前',
    type: 'text',
    default_value: '',
    trim: true,
    validate: ['required'],
  },
};
```

## 公開API

- コンポーネント: `UiBtn`、`UiTabs`、`UiForm`、`UiFormField`、`UiFormValidationMessages`、`UiFormPasswordField`、`UiFormPostcodeField`
- composable: `useApiForm`、`useForm`、`createForm`、`useFormConfigs`、`useValidation`
