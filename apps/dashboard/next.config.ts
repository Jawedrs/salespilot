import type { NextConfig } from "next";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";

loadEnv({ path: resolve(import.meta.dirname, "../../.env.local") });

const nextConfig: NextConfig = {};

export default nextConfig;
