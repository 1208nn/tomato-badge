import { decorate, parseHalf } from "./decorate";
import { vsmPath } from "./vsm";

const VSM_PREFIX = "/visual-studio-marketplace/";

/** 代理 shields.io / vsmarketplacebadges.dev 徽章并加番茄装饰。 */
export default {
  async fetch(request): Promise<Response> {
    const url = new URL(request.url);
    const target = new URL(
      (url.pathname.startsWith(VSM_PREFIX)
        ? `https://vsmarketplacebadges.dev/${vsmPath(url.pathname.slice(VSM_PREFIX.length))}`
        : `https://img.shields.io${url.pathname}`) + url.search,
    );
    target.searchParams.set("style", "flat-square");
    const res = await fetch(target);
    const body = await res.text();
    return new Response(
      res.ok
        ? decorate(
            body,
            parseHalf(url.searchParams.get("left")),
            parseHalf(url.searchParams.get("right")),
          )
        : body,
      res,
    );
  },
} satisfies ExportedHandler<Env>;
