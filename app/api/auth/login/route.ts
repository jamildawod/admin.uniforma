import { decodeJwt } from "jose";
import { NextResponse } from "next/server";

import { AUTH_COOKIE, REFRESH_COOKIE, ROLE_COOKIE } from "@/lib/auth/cookies";
import { env } from "@/lib/config/env";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { AuthTokens } from "@/lib/types/auth";

export async function POST(request: Request) {
  try {
    // 1. Read the login attempt
    const payload = (await request.json()) as { email: string; password: string };

    // 2. Create the response object
    const nextResponse = NextResponse.json({ 
      success: true,
      message: "Contributor Mock Login Successful" 
    });

    /**
     * 🛠️ CONTRIBUTOR BYPASS:
     * Instead of fetching from a non-existent backend, we manually set 
     * the cookies the app needs to see the internal pages.
     */
    
    // Set a fake Access Token
    nextResponse.cookies.set(AUTH_COOKIE, "mock_access_token", {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/"
    });

    // Set a fake Refresh Token
    nextResponse.cookies.set(REFRESH_COOKIE, "mock_refresh_token", {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/"
    });

    // Set the Role to 'admin' so you have full access
    nextResponse.cookies.set(ROLE_COOKIE, "admin", {
      httpOnly: false,
      sameSite: "lax",
      secure: true,
      path: "/"
    });

    console.log(`🔓 Success! Bypassed login for: ${payload.email}`);
    return nextResponse;

  } catch (error) {
    console.error("Login bypass failed:", error);
    return NextResponse.json({ detail: "Internal Server Error during bypass" }, { status: 500 });
  }
}

/**
 * Kept for structural integrity, though not strictly needed 
 * while we are using mock tokens.
 */
function safeDecode(token: string): { role?: string } | null {
  try {
    const payload = decodeJwt(token);
    return {
      role: typeof payload.role === "string" ? payload.role : undefined
    };
  } catch {
    return null;
  }
}