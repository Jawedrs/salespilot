import { NextResponse } from "next/server";
import { z } from "zod";
import { OrganizationAccessError, requireActiveOrganizationMember } from "@/lib/organization-access";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const searchInput = z.object({
  q: z.string().trim().max(160).optional(),
  type: z.enum(["companies", "people"]).default("companies"),
}).strict();

export async function GET(request: Request) {
  let context;
  try {
    context = await requireActiveOrganizationMember();
  } catch (error) {
    if (error instanceof OrganizationAccessError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unable to verify workspace access." }, { status: 500 });
  }

  const url = new URL(request.url);
  const parsed = searchInput.safeParse({ q: url.searchParams.get("q") ?? undefined, type: url.searchParams.get("type") ?? "companies" });
  if (!parsed.success) return NextResponse.json({ error: "Invalid search." }, { status: 400 });

  const { q, type } = parsed.data;
  const organizationId = context.membership.organizationId;
  const visibility = {
    OR: [
      { ownerOrganizationId: null, sharingScope: "SHARED" as const, evidence: { some: { sharingApproved: true } } },
      { savedBy: { some: { organizationId } } },
    ],
  };
  const term = q && q.length >= 2 ? q : undefined;

  try {
    if (type === "companies") {
      const companies = await prisma.prospectCompany.findMany({
        where: {
          AND: [
            visibility,
            ...(term ? [{ OR: [
              { name: { contains: term, mode: "insensitive" as const } },
              { domain: { contains: term, mode: "insensitive" as const } },
              { industry: { contains: term, mode: "insensitive" as const } },
              { city: { contains: term, mode: "insensitive" as const } },
              { description: { contains: term, mode: "insensitive" as const } },
            ] }] : []),
          ],
        },
        orderBy: { updatedAt: "desc" },
        take: 50,
        select: {
          id: true, name: true, domain: true, website: true, description: true,
          industry: true, employeeRange: true, countryCode: true, city: true,
          sharingScope: true, updatedAt: true,
          savedBy: { where: { organizationId }, select: { createdAt: true }, take: 1 },
          evidence: { where: { OR: [
            { sharingApproved: true, ownerOrganizationId: null },
            { ownerOrganizationId: organizationId },
          ] }, orderBy: { observedAt: "desc" }, take: 3,
            select: { sourceName: true, sourceUrl: true, summary: true, observedAt: true, confidence: true } },
          _count: { select: { people: { where: { OR: [
            { ownerOrganizationId: null, sharingScope: "SHARED", evidence: { some: { sharingApproved: true } } },
            { savedBy: { some: { organizationId } } },
          ] } } } },
        },
      });
      return NextResponse.json({ type, results: companies }, { headers: { "Cache-Control": "private, no-store" } });
    }

    const people = await prisma.prospectPerson.findMany({
      where: {
        AND: [
          visibility,
          { company: visibility },
          ...(term ? [{ OR: [
            { fullName: { contains: term, mode: "insensitive" as const } },
            { title: { contains: term, mode: "insensitive" as const } },
            { department: { contains: term, mode: "insensitive" as const } },
            { email: { contains: term, mode: "insensitive" as const } },
            { company: { name: { contains: term, mode: "insensitive" as const } } },
          ] }] : []),
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        id: true, fullName: true, title: true, department: true, email: true,
        emailStatus: true, profileUrl: true, countryCode: true, sharingScope: true, updatedAt: true,
        savedBy: { where: { organizationId }, select: { createdAt: true }, take: 1 },
        company: { select: { id: true, name: true, domain: true } },
        evidence: { where: { OR: [
          { sharingApproved: true, ownerOrganizationId: null },
          { ownerOrganizationId: organizationId },
        ] }, orderBy: { observedAt: "desc" }, take: 3,
          select: { sourceName: true, sourceUrl: true, summary: true, observedAt: true, confidence: true } },
      },
    });
    return NextResponse.json({ type, results: people }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("Prospect catalog query failed:", error);
    return NextResponse.json({ error: "Prospect search could not be completed." }, { status: 500 });
  }
}
