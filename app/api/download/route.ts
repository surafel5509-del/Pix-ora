import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Authorized download proxy.
 * Streams a media file as an attachment, but only from known provider
 * hosts — never arbitrary URLs (SSRF protection).
 */
const ALLOWED_HOST_SUFFIXES = [
  "pexels.com",
  "pixabay.com",
  "wikimedia.org",
  "wikipedia.org",
  "openverse.org",
  "flickr.com",
  "staticflickr.com",
  "wordpress.org",
  "wikimediafoundation.org",
  "nasa.gov",
  "si.edu",
  "loc.gov",
  "metmuseum.org",
  "artic.edu",
  "raw.githubusercontent.com",
];

function hostAllowed(hostname: string) {
  const h = hostname.toLowerCase();
  return ALLOWED_HOST_SUFFIXES.some((s) => h === s || h.endsWith("." + s));
}

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src");
  const name = req.nextUrl.searchParams.get("name") || "pixora-download";

  if (!src) {
    return NextResponse.json({ error: "Missing src parameter" }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (url.protocol !== "https:") {
    return NextResponse.json({ error: "Only https sources are allowed" }, { status: 400 });
  }
  if (!hostAllowed(url.hostname)) {
    return NextResponse.json({ error: "This source is not on the approved media host list" }, { status: 403 });
  }

  try {
    const upstream = await fetch(url, {
      headers: { "User-Agent": "Pixora/1.0 (download proxy)" },
      redirect: "follow",
    });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: `Source returned ${upstream.status}` }, { status: 502 });
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const ext = contentType.includes("/")
      ? "." + contentType.split("/")[1].split("+")[0].split(";")[0].trim()
      : "";
    const safeName = name.replace(/[^\w\s.-]/g, "").slice(0, 80) || "pixora-download";
    const filename = safeName.includes(".") ? safeName : safeName + ext;

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Download failed" },
      { status: 502 }
    );
  }
}
