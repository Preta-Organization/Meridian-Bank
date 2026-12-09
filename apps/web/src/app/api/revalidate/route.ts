import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook target. In Sanity: Webhook → URL https://<site>/api/revalidate,
 * projection `{_type, "slug": slug.current}`, secret = SANITY_REVALIDATE_SECRET.
 * Refreshes the document's type tag (and its slug tag) so the change shows on the next request.
 */
export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string; slug?: string }>(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
      true,
    );
    if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    if (!body?._type) return NextResponse.json({ message: "Missing _type" }, { status: 400 });

    const tags = [body._type, ...(body.slug ? [`${body._type}:${body.slug}`] : [])];
    // expire: 0, not "max": the first visit after Publish must already show the new content
    // (with "max" it gets the old page once while the new one renders).
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    return NextResponse.json({ revalidated: tags });
  } catch (err) {
    return NextResponse.json({ message: String(err) }, { status: 500 });
  }
}
