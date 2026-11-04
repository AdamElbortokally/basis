import { changesFeed } from "../../../../../../lib/changes-feed.ts";
import { phoneParams } from "../../../../../../views/PhoneView.tsx";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = phoneParams;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return new Response(changesFeed("ar", (await params).slug), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
