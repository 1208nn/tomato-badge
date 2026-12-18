import tomatoSvg from "./assets/tomato.svg";

type Half = { fill: boolean; stroke: boolean };

/** ?fill=left,right 指定填充侧，默认描边 */
export const parseHalf = (
  sides: string | null,
  side: "left" | "right",
): Half => {
  const fill = !!sides?.split(",").includes(side);
  return { fill, stroke: !fill };
};

const RECT =
  /<rect (?:x="([\d.]+)" )?width="([\d.]+)" height="20" fill="([^"]+)"\/?>/g;

const paint = (half: Half, rect: string, path: string, color: string) =>
  (half.fill ? `<rect ${rect} height="20" fill="${color}"/>` : "") +
  (half.stroke ? `<path d="${path}" fill="none" stroke="${color}"/>` : "");

/** 重绘两段式徽章：两侧各加宽 10px，交界居中，番茄叠交界上 */
export function decorate(svg: string, left: Half, right: Half): string {
  const [l, r] = [...svg.matchAll(RECT)];
  const mid = +r[1];
  const w2 = +r[2]; // 右块 x（原交界）与宽
  const L = mid + 10;
  const W = L + w2 + 10; // 新交界 / 新总宽
  const tomato = tomatoSvg.replace(
    /<svg[^>]*?width="[\d.]+" height="[\d.]+"/,
    `<svg x="${L - 7}" y="3" width="14" height="14"`,
  );
  // 相邻半边填充时，描边侧补第三条边闭合
  const leftPath = `M.5 .5 L.5 19.5 L${L} 19.5${right.fill ? ` M.5 .5 L${L} .5` : ""}`;
  const rightPath = `M${L} .5 L${W - 0.5} .5 L${W - 0.5} 19.5${left.fill ? ` M${W - 0.5} 19.5 L${L} 19.5` : ""}`;
  return svg
    .replace(l[0], () => paint(left, `width="${L}"`, leftPath, l[3]))
    .replace(r[0], () =>
      paint(right, `x="${L}" width="${w2 + 10}"`, rightPath, r[3]),
    )
    .replace(/(<svg [^>]*?width=")[\d.]+(")/, `$1${W}$2`)
    .replace(/(<text [^>]*?x=")([\d.]+)"([^>]*?)>/g, (_, pre, x, rest) => {
      const isRight = +x > mid * 10; // 文本带 scale(.1)，坐标×10
      const [half, rect] = isRight ? [right, r] : [left, l];
      const fill = half.fill ? "" : ` fill="${rect[3]}"`;
      // 右块右移 10 加宽 10（中心再 +5），右文字随之右移 150
      return `${pre}${+x + (isRight ? 150 : 0)}"${rest}${fill}>`;
    })
    .replace("</svg>", `${tomato}</svg>`);
}
