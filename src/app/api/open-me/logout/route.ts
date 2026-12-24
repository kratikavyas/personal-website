import { NextRequest, NextResponse } from "next/server";
import { revokeSessionToken, SESSION_COOKIE_NAME } from "@/lib/corner-auth";

const SECURE_HEADERS = {
  "Cache-Control": "no-store, private",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  revokeSessionToken(token);

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: SECURE_HEADERS },
  );

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
