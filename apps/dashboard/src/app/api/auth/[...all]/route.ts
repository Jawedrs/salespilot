import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
const handler = toNextJsHandler(auth);

function assertProductionAuthConfiguration() {
  if (process.env.NODE_ENV !== "production") return;

  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!secret || secret.length < 32 || !baseURL || trustedOrigins.length === 0) {
    throw new Error("Production auth requires a 32-character BETTER_AUTH_SECRET, BETTER_AUTH_URL, and BETTER_AUTH_TRUSTED_ORIGINS.");
  }

  if (new URL(baseURL).protocol !== "https:" || trustedOrigins.some((origin) => new URL(origin).protocol !== "https:")) {
    throw new Error("Production auth URLs and trusted origins must use HTTPS.");
  }
}

export async function GET(request: Request) {
  assertProductionAuthConfiguration();
  return handler.GET(request);
}

export async function POST(request: Request) {
  assertProductionAuthConfiguration();
  return handler.POST(request);
}
