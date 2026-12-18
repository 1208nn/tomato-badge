import { decorate, parseHalf } from "./decorate";

/**
 * 代理 shields.io 徽章并加番茄装饰，见 src/decorate.ts。
 */
export default {
  async fetch(request): Promise<Response> {
    const url = new URL(request.url);
    // 路径原样转发 shields.io，强制 flat-square
    const target = new URL(
      "https://img.shields.io" + url.pathname + url.search,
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
    // 直接继承上游的状态码与响应头
    return new Response(svg, res);
  },
} satisfies ExportedHandler<Env>;
