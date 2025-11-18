import { SignJWT, jwtVerify } from "jose"
import type { NextRequest } from "next/server"
import { cookies } from "next/headers"

const alg = "HS256"
const AUTH_COOKIE = "admin_session"

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error("AUTH_SECRET is not set")
  return new TextEncoder().encode(secret)
}

export async function createSession(payload: { sub: string; email: string }) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret())
  ;(await cookies()).set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  })
}

export async function clearSession() {
  ;(await cookies()).delete(AUTH_COOKIE)
}

export async function getSession(req?: NextRequest): Promise<{ sub: string; email: string } | null> {
  try {
    const c = req ? req.cookies.get(AUTH_COOKIE)?.value : (await cookies()).get(AUTH_COOKIE)?.value
    if (!c) return null
    const { payload } = await jwtVerify(c, getSecret())
    return { sub: String(payload.sub), email: String(payload.email) }
  } catch {
    return null
  }
}
