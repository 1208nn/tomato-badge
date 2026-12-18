import tomatoSvg from "./tomato.svg";

export type Half = { fill: boolean; stroke: boolean };

/** ?left= / ?right= 风格参数（fill / stroke 的逗号组合），默认填充 */
export const parseHalf = (v: string | null): Half => ({
  fill: v === null || v.includes("fill"),
  stroke: !!v?.includes("stroke"),
});

/**
 * 重绘两段式徽章为 flat-square：两侧各加宽 10px，交界移到正中，番茄叠在交界上；
 * 描边只描靠外的两边，交界不描；关闭填充的半块文字染成该半颜色。
 */
export function decorate(svg: string, left: Half, right: Half): string {
  // 仅处理两块 rect 结构；单块或异形徽章原样返回
  const [l, r] = [
    ...svg.matchAll(
      /<rect (?:x="([\d.]+)" )?width="([\d.]+)" height="20" fill="([^"]+)"\/?>/g,
    ),
  ];
  if (!l || !r?.[1]) return svg;
  const mid = +r[1];
  const [leftColor, rightColor] = [l[3], r[3]];
  const S = svg.includes("scale(.1)") ? 10 : 1; // 文本带 scale(.1) 时坐标×10
  const L = mid + 10;
  const W = L + +r[2] + 10;
  // clipPath 去 rx 压成 flat-square，渐变层跟随加宽
  const widened = svg
    .replace(
      /(<clipPath[^>]*>\s*<rect )width="[\d.]+"( height="20")( rx="[\d.]+")?/,
      `$1width="${W}"$2`,
    )
    .replace(
      /(<rect )width="[\d.]+"( height="20" fill="url\(#)/,
      `$1width="${W}"$2`,
    );
  const tomato = tomatoSvg.replace(
    /<svg[^>]*?width="[\d.]+" height="[\d.]+"/,
    `<svg x="${L - 7}" y="3" width="14" height="14"`,
  );
  return widened
    .replace(
      l[0],
      () =>
        (left.fill
          ? `<rect width="${L}" height="20" fill="${leftColor}"/>`
          : "") +
        (left.stroke
          ? `<path d="M.5 .5 L.5 19.5 L${L} 19.5" fill="none" stroke="${leftColor}"/>`
          : ""),
    )
    .replace(
      r[0],
      () =>
        (right.fill
          ? `<rect x="${L}" width="${+r[2] + 10}" height="20" fill="${rightColor}"/>`
          : "") +
        (right.stroke
          ? `<path d="M${L} .5 L${W - 0.5} .5 L${W - 0.5} 19.5" fill="none" stroke="${rightColor}"/>`
          : ""),
    )
    .replace(/(<svg [^>]*?width=")([\d.]+)(")/, (_, a, w, b) => `${a}${W}${b}`)
    .replace(
      /(<text [^>]*?x=")([\d.]+)(")([^>]*?)(>)/g,
      (_, a, x, b, rest, gt) => {
        const isRight = +x > mid * S;
        const open = `${a}${+x + (isRight ? 15 * S : 0)}${b}`;
        if ((isRight ? right : left).fill) return `${open}${rest}${gt}`;
        const color = (isRight ? r : l)[3];
        const filled = /fill="[^"]*"/.exec(rest);
        // text 已带 fill（如阴影文字）时替换其值而非追加，避免重复属性破坏 XML 良构性
        return filled
          ? `${open}${rest.replace(filled[0], () => `fill="${color}"`)}${gt}`
          : `${open}${rest} fill="${color}"${gt}`;
      },
    )
    .replace("</svg>", `${tomato}</svg>`);
}
