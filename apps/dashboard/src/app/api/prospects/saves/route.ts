import { NextResponse } from "next/server";
import { z } from "zod";
import { OrganizationAccessError, requireActiveOrganizationMember } from "@/lib/organization-access";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const saveInput = z.discriminatedUnion("type", [
  z.object({ type: z.literal("company"), id: z.string().min(1).max(64) }).strict(),
  z.object({ type: z.literal("person"), id: z.string().min(1).max(64) }).strict(),
]);

export async function POST(request: Request) {
  let context;
  try {
    context = await requireActiveOrganizationMember();
  } catch (error) {
    if (error instanceof OrganizationAccessError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unable to verify workspace access." }, { status: 500 });
  }

  let input: z.infer<typeof saveInput>;
  try {
    input = saveInput.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a valid company or person to save." }, { status: 400 });
  }

  const { organizationId, userId } = context.membership;
  try {
    if (input.type === "company") {
      const visible = await prisma.prospectCompany.findFirst({
        where: { id: input.id, OR: [
          { ownerOrganizationId: null, sharingScope: "SHARED", evidence: { some: { sharingApproved: true } } },
          { savedBy: { some: { organizationId } } },
        ] },
        select: { id: true },
      });
      if (!visible) return NextResponse.json({ error: "Company not found." }, { status: 404 });
      await prisma.savedCompany.upsert({
        where: { organizationId_companyId: { organizationId, companyId: input.id } },
        create: { organizationId, companyId: input.id, savedByUserId: userId },
        update: {},
      });
    } else {
      const visible = await prisma.prospectPerson.findFirst({
        where: {
          id: input.id,
          OR: [
            { ownerOrganizationId: null, sharingScope: "SHARED", evidence: { some: { sharingApproved: true } } },
            { savedBy: { some: { organizationId } } },
          ],
          company: { OR: [
            { ownerOrganizationId: null, sharingScope: "SHARED", evidence: { some: { sharingApproved: true } } },
            { savedBy: { some: { organizationId } } },
          ] },
        },
        select: { id: true },
      });
      if (!visible) return NextResponse.json({ error: "Person not found." }, { status: 404 });
      await prisma.savedPerson.upsert({
        where: { organizationId_personId: { organizationId, personId: input.id } },
        create: { organizationId, personId: input.id, savedByUserId: userId },
        update: {},
      });
    }
    return NextResponse.json({ saved: true });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("Prospect save failed:", error);
    return NextResponse.json({ error: "The prospect could not be saved." }, { status: 500 });
  }
}
