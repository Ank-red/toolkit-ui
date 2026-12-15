/**
 * mountTitlebar() で BarTitle コンポーネントへ渡すリアクティブ Props ボックスを生成する
 */
export function createTitlebarPropsBox(initial) {
  const propsBox = $state({ ...initial });
  return propsBox;
}
