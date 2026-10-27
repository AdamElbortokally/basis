import { changesFeed } from "../../../../../lib/changes-feed.ts";

export const dynamic = "force-static";

export function GET() {
  return new Response(changesFeed("ar"), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
