import "server-only";

import { z } from "zod";
import { ProspectSharingScope } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const evidenceInput = z.object({
  sourceName: z.string().trim().min(1).max(100),
  sourceUrl: z.url().max(2048).refine((value) => new URL(value).protocol === "https:", "Evidence URLs must use HTTPS."),
  sourceRecordId: z.string().trim().max(200).optional(),
  summary: z.string().trim().min(1).max(2000),
  observedAt: z.coerce.date().optional(),
  confidence: z.number().int().min(0).max(100).optional(),
  sharingApproved: z.boolean().default(false),
});

const personInput = z.object({
  sourceId: z.string().trim().min(1).max(200),
  fullName: z.string().trim().min(1).max(200),
  firstName: z.string().trim().max(100).nullable().optional(),
  lastName: z.string().trim().max(100).nullable().optional(),
  title: z.string().trim().max(200).nullable().optional(),
  department: z.string().trim().max(120).nullable().optional(),
  email: z.email().max(320).nullable().optional(),
  emailStatus: z.string().trim().max(80).nullable().optional(),
  profileUrl: z.url().max(2048).nullable().optional(),
  countryCode: z.string().regex(/^[A-Z]{2}$/).nullable().optional(),
  evidence: evidenceInput,
});

const discoveredCompanyInput = z.object({
  source: z.string().trim().min(1).max(100),
  sourceId: z.string().trim().min(1).max(200),
  name: z.string().trim().min(1).max(200),
  domain: z.string().trim().max(253).nullable().optional(),
  website: z.url().max(2048).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  industry: z.string().trim().max(120).nullable().optional(),
  employeeRange: z.string().trim().max(80).nullable().optional(),
  countryCode: z.string().regex(/^[A-Z]{2}$/).nullable().optional(),
  city: z.string().trim().max(120).nullable().optional(),
  evidence: evidenceInput,
  people: z.array(personInput).max(100).default([]),
}).strict();

export type DiscoveredCompanyInput = z.input<typeof discoveredCompanyInput>;

export type DiscoveryWorkspace = { organizationId: string; userId: string };

function normalizeDomain(domain?: string | null, website?: string | null) {
  const candidate = domain ?? (website ? new URL(website).hostname : null);
  return candidate?.trim().toLowerCase().replace(/^www\./, "").replace(/\.$/, "") || null;
}

function normalizeProfileUrl(value?: string | null) {
  if (!value) return null;
  const url = new URL(value);
  url.hash = "";
  url.search = "";
  return url.toString().replace(/\/$/, "").toLowerCase();
}

/** Store an agent discovery in SalesPilot's catalog with deduplication and evidence. */
export async function ingestDiscoveredCompany(rawInput: DiscoveredCompanyInput, workspace: DiscoveryWorkspace) {
  const input = discoveredCompanyInput.parse(rawInput);
  const canonicalDomain = normalizeDomain(input.domain, input.website);
  const evidence = input.evidence;
  const sharingScope = evidence.sharingApproved ? ProspectSharingScope.SHARED : ProspectSharingScope.WORKSPACE;

  return prisma.$transaction(async (tx) => {
    const identityWhere = canonicalDomain
      ? { canonicalDomain }
      : { source: input.source, sourceId: input.sourceId };
    const sharedCompany = await tx.prospectCompany.findFirst({
      where: {
        ...identityWhere,
        ownerOrganizationId: null,
        sharingScope: ProspectSharingScope.SHARED,
        evidence: { some: { sharingApproved: true } },
      },
    });
    const privateCompany = await tx.prospectCompany.findFirst({
      where: { ...identityWhere, ownerOrganizationId: workspace.organizationId },
    });
    const existingCompany = sharedCompany ?? privateCompany;

    const company = existingCompany
      ? await tx.prospectCompany.update({
          where: { id: existingCompany.id },
          data: {
            name: existingCompany.name || input.name,
            domain: existingCompany.domain ?? input.domain ?? canonicalDomain,
            website: existingCompany.website ?? input.website ?? (canonicalDomain ? `https://${canonicalDomain}` : null),
            description: existingCompany.description ?? input.description,
            industry: existingCompany.industry ?? input.industry,
            employeeRange: existingCompany.employeeRange ?? input.employeeRange,
            countryCode: existingCompany.countryCode ?? input.countryCode,
            city: existingCompany.city ?? input.city,
            canonicalDomain: existingCompany.canonicalDomain ?? canonicalDomain,
            ...(sharingScope === ProspectSharingScope.SHARED
              ? { sharingScope, ownerOrganizationId: null }
              : {}),
          },
        })
      : await tx.prospectCompany.create({
          data: {
            ownerOrganizationId: evidence.sharingApproved ? null : workspace.organizationId,
            source: input.source,
            sourceId: input.sourceId,
            name: input.name,
            domain: input.domain ?? canonicalDomain,
            website: input.website ?? (canonicalDomain ? `https://${canonicalDomain}` : null),
            description: input.description,
            industry: input.industry,
            employeeRange: input.employeeRange,
            countryCode: input.countryCode,
            city: input.city,
            canonicalDomain,
            sharingScope,
          },
        });

    const member = await tx.member.findUnique({
      where: { organizationId_userId: { organizationId: workspace.organizationId, userId: workspace.userId } },
      select: { userId: true },
    });
    if (!member) throw new Error("Discovery workspace membership could not be verified.");

    await tx.savedCompany.upsert({
      where: { organizationId_companyId: { organizationId: workspace.organizationId, companyId: company.id } },
      create: { organizationId: workspace.organizationId, companyId: company.id, savedByUserId: member.userId },
      update: {},
    });

    await tx.prospectEvidence.create({
      data: {
        ownerOrganizationId: evidence.sharingApproved ? null : workspace.organizationId,
        companyId: company.id,
        sourceName: evidence.sourceName,
        sourceUrl: evidence.sourceUrl,
        sourceRecordId: evidence.sourceRecordId,
        summary: evidence.summary,
        observedAt: evidence.observedAt ?? new Date(),
        confidence: evidence.confidence,
        sharingApproved: evidence.sharingApproved,
      },
    });

    const people = [];
    for (const candidate of input.people) {
      const normalizedEmail = candidate.email?.trim().toLowerCase() ?? null;
      const canonicalProfileUrl = normalizeProfileUrl(candidate.profileUrl);
      const personSharingScope = candidate.evidence.sharingApproved ? ProspectSharingScope.SHARED : ProspectSharingScope.WORKSPACE;
      const personIdentity = normalizedEmail
        ? { companyId: company.id, normalizedEmail }
        : canonicalProfileUrl
          ? { companyId: company.id, canonicalProfileUrl }
          : { source: input.source, sourceId: candidate.sourceId };
      const sharedPerson = await tx.prospectPerson.findFirst({
        where: {
          ...personIdentity,
          ownerOrganizationId: null,
          sharingScope: ProspectSharingScope.SHARED,
          evidence: { some: { sharingApproved: true } },
        },
      });
      const privatePerson = await tx.prospectPerson.findFirst({
        where: { ...personIdentity, ownerOrganizationId: workspace.organizationId },
      });
      const existingPerson = sharedPerson ?? privatePerson;

      const person = existingPerson
        ? await tx.prospectPerson.update({
            where: { id: existingPerson.id },
            data: {
              fullName: existingPerson.fullName || candidate.fullName,
              firstName: existingPerson.firstName ?? candidate.firstName,
              lastName: existingPerson.lastName ?? candidate.lastName,
              title: existingPerson.title ?? candidate.title,
              department: existingPerson.department ?? candidate.department,
              email: existingPerson.email ?? candidate.email,
              emailStatus: existingPerson.emailStatus ?? candidate.emailStatus,
              profileUrl: existingPerson.profileUrl ?? candidate.profileUrl,
              countryCode: existingPerson.countryCode ?? candidate.countryCode,
              normalizedEmail: existingPerson.normalizedEmail ?? normalizedEmail,
              canonicalProfileUrl: existingPerson.canonicalProfileUrl ?? canonicalProfileUrl,
              ...(personSharingScope === ProspectSharingScope.SHARED
                ? { sharingScope: personSharingScope, ownerOrganizationId: null }
                : {}),
            },
          })
        : await tx.prospectPerson.create({
            data: {
              ownerOrganizationId: personSharingScope === ProspectSharingScope.SHARED ? null : workspace.organizationId,
              source: input.source,
              sourceId: candidate.sourceId,
              companyId: company.id,
              fullName: candidate.fullName,
              firstName: candidate.firstName,
              lastName: candidate.lastName,
              title: candidate.title,
              department: candidate.department,
              email: candidate.email,
              emailStatus: candidate.emailStatus,
              profileUrl: candidate.profileUrl,
              countryCode: candidate.countryCode,
              normalizedEmail,
              canonicalProfileUrl,
              sharingScope: personSharingScope,
            },
          });

      await tx.prospectEvidence.create({
        data: {
          ownerOrganizationId: candidate.evidence.sharingApproved ? null : workspace.organizationId,
          personId: person.id,
          sourceName: candidate.evidence.sourceName,
          sourceUrl: candidate.evidence.sourceUrl,
          sourceRecordId: candidate.evidence.sourceRecordId,
          summary: candidate.evidence.summary,
          observedAt: candidate.evidence.observedAt ?? new Date(),
          confidence: candidate.evidence.confidence,
          sharingApproved: candidate.evidence.sharingApproved,
        },
      });
      await tx.savedPerson.upsert({
        where: { organizationId_personId: { organizationId: workspace.organizationId, personId: person.id } },
        create: { organizationId: workspace.organizationId, personId: person.id, savedByUserId: member.userId },
        update: {},
      });
      people.push(person);
    }

    return { company, people };
  });
}
