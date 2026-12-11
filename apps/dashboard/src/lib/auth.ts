import "server-only";

import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const production = process.env.NODE_ENV === "production";
const serverEnvironment = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_URL: z.string().url().optional(),
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
}).parse(process.env);
const secret = serverEnvironment.BETTER_AUTH_SECRET;
const baseURL = serverEnvironment.BETTER_AUTH_URL ?? "http://localhost:3000";
const trustedOrigins = (serverEnvironment.BETTER_AUTH_TRUSTED_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  appName: "SalesPilot AI",
  baseURL,
  ...(secret ? { secret } : {}),
  trustedOrigins,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: production,
    requireEmailVerification: production,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  plugins: [organization()],
  advanced: {
    database: { joins: true },
    useSecureCookies: production,
  },
});

export type AuthSession = typeof auth.$Infer.Session;
