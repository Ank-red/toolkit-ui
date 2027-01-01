/** 安全な `localStorage` 読み書きヘルパー（ストレージ非対応・容量超過時の例外吸収・プロトタイプ汚染遮断） */
/** `localStorage` から文字列値を安全に読み込む */
export declare function readStorageString(
  key: string,
  fallback: string,
): string;
export declare function readStorageString(key: string): string | null;
/** `localStorage` へ文字列値を安全に書き込む */
export declare function writeStorageString(key: string, value: string): void;
/** `localStorage` から指定キーを安全に削除する */
export declare function removeStorageItem(key: string): void;
/** `localStorage` から真偽値を安全に読み込む */
export declare function readStorageBoolean(
  key: string,
  fallback: boolean,
): boolean;
/** `localStorage` へ真偽値を安全に書き込む */
export declare function writeStorageBoolean(key: string, value: boolean): void;
/** `localStorage` から JSON 値を安全に読み込み、プロトタイプ汚染キー遮断と任意型ガード検証を行う */
export declare function readStorageJson<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T;
/** `localStorage` へ JSON シリアライズ可能な値を安全に書き込む */
export declare function writeStorageJson(key: string, value: unknown): void;
