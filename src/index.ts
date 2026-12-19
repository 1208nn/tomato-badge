import { decorate, parseHalf } from "./decorate";
import { vsmPath } from "./vsm";

const VSM_PREFIX = "/visual-studio-marketplace/";

/** 代理 shields.io / vsmarketplacebadges.dev 徽章并加番茄装饰；解析异常时回源。 */
export default {
  async fetch(request, _env, ctx): Promise<Response> {
    ctx.passThroughOnException();
    const url = new URL(request.url);
    const target = new URL(
      (url.pathname.startsWith(VSM_PREFIX)
        ? `https://vsmarketplacebadges.dev/${vsmPath(url.pathname.slice(VSM_PREFIX.length))}`
        : `https://img.shields.io${url.pathname}`) + url.search,
    );
    target.searchParams.set("style", "flat-square");
    const res = await fetch(target);
    const svg = await res.text();
    if (svg.includes("410: gif no longer available"))
      throw new Error("upstream gif");
    if (svg.includes("404: badge not found"))
      throw new Error("upstream badge not found");
    return new Response(
      decorate(
        svg,
        parseHalf(url.searchParams.get("fill"), "left"),
        parseHalf(url.searchParams.get("fill"), "right"),
      ),
      res,
    );
  },
} satisfies ExportedHandler<Env>;
