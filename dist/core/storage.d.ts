/** 安全な `localStorage` 読み書きヘルパー（ストレージ非対応・容量超過時の例外吸収） */
/**
 * `localStorage` から文字列値を安全に読み込む
 */
export declare function readStorageString(
  key: string,
  fallback: string,
): string;
export declare function readStorageString(key: string): string | null;
/**
 * `localStorage` へ文字列値を安全に書き込む
 */
export declare function writeStorageString(key: string, value: string): void;
/**
 * `localStorage` から真偽値を安全に読み込む
 */
export declare function readStorageBoolean(
  key: string,
  fallback: boolean,
): boolean;
/**
 * `localStorage` へ真偽値を安全に書き込む
 */
export declare function writeStorageBoolean(key: string, value: boolean): void;
