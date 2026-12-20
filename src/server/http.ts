import { NextResponse } from "next/server";

export function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export function tooLarge(request: Request, maxBytes: number): boolean {
  return Number(request.headers.get("content-length") ?? 0) > maxBytes;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function siteOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  return (configured ?? new URL(request.url).origin).replace(/\/$/, "");
}