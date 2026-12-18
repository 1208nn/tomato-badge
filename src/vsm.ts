// img.shields.io 老 visual-studio-marketplace 路由名 → vsmarketplacebadges.dev 路径
const ROUTES: Record<string, string> = {
  i: "installs",
  "i-short": "installs-short",
  v: "version",
  "v-short": "version-short",
  d: "downloads",
  "rating/stars": "rating",
  "rating/stars-short": "rating-short",
};

/** 前缀后的路径段按 shields 老格式改写；未命中原样返回（trending-*、versioninsights 等） */
export function vsmPath(rest: string): string {
  const seg = rest.split("/").filter(Boolean);
  const pair = seg.slice(0, 2).join("/");
  if (ROUTES[pair]) return [ROUTES[pair], ...seg.slice(2)].join("/");
  if (ROUTES[seg[0]]) return [ROUTES[seg[0]], ...seg.slice(1)].join("/");
  return rest;
}
