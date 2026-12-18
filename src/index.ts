import { decorate, parseHalf } from "./decorate";

/** 代理 shields.io / vsmarketplacebadges.dev 徽章并加番茄装饰。 */
export default {
  async fetch(request): Promise<Response> {
    const url = new URL(request.url);
    const marketplace = url.pathname.startsWith("/vsmarketplace/");
    const target = new URL(
      (marketplace
        ? "https://vsmarketplacebadges.dev"
        : "https://img.shields.io") +
        url.pathname.slice(marketplace ? "/vsmarketplace".length : 0) +
        url.search,
    );
    // vsmarketplace 徽章由 decorate 去圆角压成 flat-square
    if (!marketplace) target.searchParams.set("style", "flat-square");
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
