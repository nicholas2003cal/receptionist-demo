import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.REALTIME_MODEL || "gpt-4o-realtime-preview-2024-12-17";

  if (!apiKey) {
    return NextResponse.json({ ok: false, error: "Missing OPENAI_API_KEY" }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const tid = searchParams.get("tid") || "default";
    const biz = searchParams.get("biz") || "Your Business";
    const locale = searchParams.get("locale") || "en-US";
    const debug = searchParams.get("debug") === "1";

    // IMPORTANT: No "audio": {...} here. Use top-level "voice".
    const body = {
      model,
      modalities: ["audio", "text"],
      voice: "alloy",
      instructions: `You are a friendly, concise AI receptionist for ${biz} (tenant: ${tid}). Keep replies short and natural. Speak ${locale}. If the call just started and you haven't spoken yet, greet first.`,
    };

    const resp = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "OpenAI-Beta": "realtime=v1",
      },
      body: JSON.stringify(body),
    });

    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json(
        {
          ok: false,
          status: resp.status,
          statusText: resp.statusText,
          error: safeParse(text),
          sent: debug ? body : undefined,
        },
        { status: 500 }
      );
    }

    const data = await resp.json();
    return NextResponse.json({
      ok: true,
      model,
      client_secret: data.client_secret?.value as string,
    });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err?.message || err) }, { status: 500 });
  }
}

function safeParse(text: string) {
  try { return JSON.parse(text); } catch { return text; }
}
