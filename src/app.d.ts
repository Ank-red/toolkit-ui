/// <reference types="vite/client" />
import type {} from "beercss";

/**
 * Web 標準 Window Controls Overlay API のジオメトリ変更イベント
 */
interface WindowControlsOverlayGeometryChangeEvent extends Event {
  /** タイトルバー領域の矩形 */
  readonly titlebarAreaRect: DOMRect;
  /** Window Controls Overlay が現在表示中かどうか */
  readonly visible: boolean;
}

/**
 * Navigator.windowControlsOverlay の型定義
 */
interface WindowControlsOverlay extends EventTarget {
  /** Window Controls Overlay が有効表示中かどうか */
  readonly visible: boolean;
  /** タイトルバーとして利用可能な領域の矩形を返す */
  getTitlebarAreaRect(): DOMRect;
  addEventListener(
    type: "geometrychange",
    listener: (event: WindowControlsOverlayGeometryChangeEvent) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener(
    type: "geometrychange",
    listener: (event: WindowControlsOverlayGeometryChangeEvent) => void,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface Navigator {
    readonly windowControlsOverlay?: WindowControlsOverlay;
  }
}

export {};
