import { NextResponse } from "next/server";
import { z } from "zod";
import { OrganizationAccessError, requireActiveOrganizationMember } from "@/lib/organization-access";

export const runtime = "nodejs";

const inputSchema = z.object({
  definition: z.string().trim().min(3).max(500),
}).strict();

const companySchema = z.object({
  domain: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  geo: z.string().nullable().optional(),
  geo_subdivision: z.string().nullable().optional(),
  geo_city: z.string().nullable().optional(),
  size: z.number().nullable().optional(),
  linkedin_url: z.string().nullable().optional(),
});

const upstreamSchema = z.object({
  success: z.boolean().optional(),
  companies: z.array(companySchema),
  meta: z.object({
    total: z.number().optional(),
    results_count: z.number().optional(),
    credits_charged: z.number().optional(),
  }),
});

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  try {
    await requireActiveOrganizationMember();
  } catch (error) {
    if (error instanceof OrganizationAccessError) {
      return jsonError(error.message, error.status);
    }
    return jsonError("Unable to verify workspace access.", 500);
  }

  const apiKey = process.env.EXPLEE_API_KEY;
  if (!apiKey) {
    return jsonError("Prospect search is not configured. Add EXPLEE_API_KEY on the server.", 503);
  }

  let input: z.infer<typeof inputSchema>;
  try {
    const reader = request.body?.getReader();
    if (!reader) return jsonError("A JSON search request is required.", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16_384) {
        await reader.cancel();
        return jsonError("Search request is too large.", 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    input = inputSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return jsonError("Provide a search definition between 3 and 500 characters.", 400);
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch("https://api.explee.com/public/api/v1/search/companies", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-API-Key": apiKey,
      },
      // Fixed to page 1, the ten-result unauthenticated free zone, with no
      // criteria, deduplication, or user-controlled pagination.
      body: JSON.stringify({ filters: { definition: input.definition }, page: 1, page_size: 10 }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
  } catch {
    return jsonError("Prospect provider is unavailable. Try again shortly.", 502);
  }

  if (!upstreamResponse.ok) {
    if (upstreamResponse.status === 402) {
      return jsonError("The prospect provider requires a positive credit balance, even for free results.", 402);
    }
    if (upstreamResponse.status === 429) {
      return jsonError("The prospect provider preview limit has been reached. Try again later.", 429);
    }
    if (upstreamResponse.status === 401) {
      return jsonError("The server prospect provider key was rejected. Check its configuration.", 503);
    }
    return jsonError("Prospect search could not be completed.", 502);
  }

  let result: z.infer<typeof upstreamSchema>;
  try {
    result = upstreamSchema.parse(await upstreamResponse.json());
  } catch {
    return jsonError("The prospect provider returned an unexpected response.", 502);
  }

  return NextResponse.json({
    companies: result.companies,
    meta: {
      total: result.meta.total ?? result.companies.length,
      resultsCount: result.meta.results_count ?? result.companies.length,
      creditsCharged: result.meta.credits_charged ?? 0,
    },
  }, { headers: { "Cache-Control": "private, no-store" } });
}
