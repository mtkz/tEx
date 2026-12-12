import { endpoints } from "@/utils";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const lang = searchParams.get("lang");
  const symbol = searchParams.get("symbol");

  if (!lang || !symbol) {
    return NextResponse.json(
      { error: "Missing required query params: lang, symbol" },
      { status: 400 }
    );
  }

  const targetUrl = `${endpoints.coinPriceContent({symbol, lang})}/`;

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // Example: Add auth token or API Key if needed
        // Authorization: `Bearer ${process.env.EXTERNAL_API_KEY}`,
      },
      // Disable Next.js caching (proxy should pass every request live)
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Upstream request failed", status: res.status },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: "Proxy error", message },
      { status: 500 }
    );
  }
}