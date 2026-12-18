// img.shields.io 老 visual-studio-marketplace 路由名（单段）→ vsmarketplacebadges.dev 类型
const ROUTES: Record<string, string> = {
  i: "installs",
  "i-short": "installs-short",
  v: "version",
  "v-short": "version-short",
  d: "downloads",
  "d-short": "downloads-short",
  r: "rating",
  stars: "rating-star",
};

/** 未命中（rating、trending-* 等 vsm 原生类型）原样透传 */
export function vsmPath(rest: string): string {
  const seg = rest.split("/").filter(Boolean);
  const type = ROUTES[seg[0]];
  return type ? [type, ...seg.slice(1)].join("/") : rest;
}
