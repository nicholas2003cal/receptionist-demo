// app/api/trial/route.ts
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";           // disable any caching

export async function GET() {
  // Open http://localhost:3000/api/trial in your browser — you should see this JSON.
  return NextResponse.json({ ok: true, route: "/api/trial", method: "GET" });
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let data: Record<string, any> = {};
    if (contentType.includes("application/json")) {
      data = await req.json();
    } else {
      const fd = await req.formData();
      data = Object.fromEntries(fd.entries());
    }

    console.log("📩 /api/trial received:", data);

    // respond 200 OK no matter what so the client isn't blocked
    return NextResponse.json({ ok: true, received: data }, { status: 200 });
  } catch (err: any) {
    console.error("❌ /api/trial failed:", err);
    // still return 200 with error details so we can see it in the browser
    return NextResponse.json(
      { ok: false, error: String(err?.message || err) },
      { status: 200 }
    );
  }
}
