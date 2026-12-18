import tomatoSvg from "./tomato.svg";

type Half = { fill: boolean; stroke: boolean };

/** ?left= / ?right=（fill / stroke 组合），默认填充 */
export const parseHalf = (v: string | null): Half => ({
  fill: v?.includes("fill") ?? true,
  stroke: !!v?.includes("stroke"),
});

/** 左右两块色 rect：捕获 x、宽、填充色 */
const RECT =
  /<rect (?:x="([\d.]+)" )?width="([\d.]+)" height="20" fill="([^"]+)"\/?>/g;

/** 重绘两段式徽章：两侧各加宽 10px，交界居中，番茄叠交界上 */
export function decorate(svg: string, left: Half, right: Half): string {
  // 仅处理两块 rect 结构；单块或异形徽章原样返回
  const [l, r] = [...svg.matchAll(RECT)];
  if (!l || !r?.[2]) return svg;
  const mid = +r[1],
    w2 = +r[2]; // 右块 x（原交界）与宽
  const L = mid + 10,
    W = L + w2 + 10; // 新交界 / 新总宽
  const tomato = tomatoSvg.replace(
    /<svg[^>]*?width="[\d.]+" height="[\d.]+"/,
    `<svg x="${L - 7}" y="3" width="14" height="14"`,
  );
  return svg
    .replace(
      l[0],
      () =>
        (left.fill ? `<rect width="${L}" height="20" fill="${l[3]}"/>` : "") +
        (left.stroke
          ? `<path d="M.5 .5 L.5 19.5 L${L} 19.5" fill="none" stroke="${l[3]}"/>`
          : ""),
    )
    .replace(
      r[0],
      () =>
        (right.fill
          ? `<rect x="${L}" width="${w2 + 10}" height="20" fill="${r[3]}"/>`
          : "") +
        (right.stroke
          ? `<path d="M${L} .5 L${W - 0.5} .5 L${W - 0.5} 19.5" fill="none" stroke="${r[3]}"/>`
          : ""),
    )
    .replace(/(<svg [^>]*?width=")([\d.]+)(")/, (_, a, w, b) => `${a}${W}${b}`)
    .replace(
      /(<text [^>]*?x=")([\d.]+)(")([^>]*?)(>)/g,
      (_, a, x, b, rest, gt) => {
        const isRight = +x > mid * 10; // 文本带 scale(.1)，坐标×10
        // 右块右移 10 加宽 10（中心再 +5），右文字随之右移 150
        const open = `${a}${+x + (isRight ? 150 : 0)}${b}`;
        return (isRight ? right : left).fill
          ? `${open}${rest}${gt}`
          : `${open}${rest} fill="${(isRight ? r : l)[3]}"${gt}`;
      },
    )
    .replace("</svg>", `${tomato}</svg>`);
}
