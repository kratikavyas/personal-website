import { NextRequest, NextResponse } from "next/server";
import {
  clearRateLimit,
  createSessionToken,
  isCornerConfigured,
  isRateLimited,
  recordFailedAttempt,
  SESSION_COOKIE_NAME,
  verifyCornerPassword,
} from "@/lib/corner-auth";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

const SECURE_HEADERS = {
  "Cache-Control": "no-store, private",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes and try again." },
      { status: 429, headers: SECURE_HEADERS },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body?.password === "string") {
      password = body.password;
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: SECURE_HEADERS },
    );
  }

  if (!isCornerConfigured()) {
    return NextResponse.json(
      {
        error: "This corner isn't configured yet.",
        code: "MISSING_ENV",
      },
      { status: 503, headers: SECURE_HEADERS },
    );
  }

  if (!verifyCornerPassword(password)) {
    recordFailedAttempt(ip);
    await new Promise((resolve) => setTimeout(resolve, 200));
    return NextResponse.json(
      {
        error:
          "Hmm, not quite. 🫣\nLooks like you'll have to ask me for the password. There's no other way around it 🎄",
        code: "INVALID_PASSWORD",
      },
      { status: 401, headers: SECURE_HEADERS },
    );
  }

  clearRateLimit(ip);
  const token = createSessionToken();

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: SECURE_HEADERS },
  );

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return response;
}
