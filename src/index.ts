import { decorate, parseHalf } from "./decorate";
import { vsmPath } from "./vsm";

// /vsmarketplace 与 img.shields.io 老 vsmarket 路由前缀，均转发 vsmarketplacebadges.dev
const VSM_PREFIXES = ["/vsmarketplace", "/visual-studio-marketplace"];

/** 代理 shields.io / vsmarketplacebadges.dev 徽章并加番茄装饰。 */
export default {
  async fetch(request): Promise<Response> {
    const url = new URL(request.url);
    const prefix = VSM_PREFIXES.find((p) => url.pathname.startsWith(p + "/"));
    const target = new URL(
      prefix
        ? "https://vsmarketplacebadges.dev/" +
            vsmPath(url.pathname.slice(prefix.length + 1)) +
            url.search
        : "https://img.shields.io" + url.pathname + url.search,
    );
    target.searchParams.set("style", "flat-square");
    const res = await fetch(target);
    const svg = res.ok
      ? decorate(
          await res.text(),
          parseHalf(url.searchParams.get("left")),
          parseHalf(url.searchParams.get("right")),
        )
      : await res.text();
    return new Response(svg, res);
  },
} satisfies ExportedHandler<Env>;
