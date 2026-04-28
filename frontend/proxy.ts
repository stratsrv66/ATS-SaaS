import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Décode le payload d'un JWT sans librairie externe (compatible Edge runtime) */
function decodeJwtPayload(token: string): { role?: string; exp?: number } | null {
  try {
    const base64 = token.split(".")[1];
    const json = Buffer.from(base64, "base64").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Vérifie si le token est expiré */
function isExpired(payload: { exp?: number }): boolean {
  if (!payload.exp) return true;
  return payload.exp * 1000 < Date.now();
}

/** Protège les routes selon l'authentification et le rôle */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("ats_token")?.value;

  const isUserRoute = pathname.startsWith("/dashboard");
  const isRecruiterRoute = pathname.startsWith("/recruiter");
  const isProtectedRoute = isUserRoute || isRecruiterRoute;

  if (!isProtectedRoute) return NextResponse.next();

  // Pas de token → redirection vers la connexion
  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const payload = decodeJwtPayload(token);

  // Token invalide ou expiré
  if (!payload || isExpired(payload)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const role = payload.role;

  // Rôle incorrect pour la route
  if (isUserRoute && role !== "USER") {
    const url = request.nextUrl.clone();
    url.pathname = "/recruiter";
    return NextResponse.redirect(url);
  }

  if (isRecruiterRoute && role !== "RECRUITER") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/recruiter/:path*"],
};
