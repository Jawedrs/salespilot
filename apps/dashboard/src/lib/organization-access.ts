import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export class OrganizationAccessError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
    this.name = "OrganizationAccessError";
  }
}

/** Resolve the signed-in user and prove membership before tenant data access. */
export async function requireOrganizationMember(organizationId: string) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    throw new OrganizationAccessError(401, "Authentication required.");
  }

  const membership = await prisma.member.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: session.user.id,
      },
    },
    select: { organizationId: true, userId: true, role: true },
  });

  if (!membership) {
    throw new OrganizationAccessError(403, "You do not have access to this workspace.");
  }

  return { session, membership };
}

/** Resolve the active workspace from the signed-in session and verify membership. */
export async function requireActiveOrganizationMember() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    throw new OrganizationAccessError(401, "Authentication required.");
  }

  const organizationId = session.session.activeOrganizationId;
  if (!organizationId) {
    throw new OrganizationAccessError(403, "Select a workspace before searching prospects.");
  }

  const membership = await prisma.member.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: session.user.id,
      },
    },
    select: { organizationId: true, userId: true, role: true },
  });

  if (!membership) {
    throw new OrganizationAccessError(403, "You do not have access to this workspace.");
  }

  return { session, membership };
}

export async function requireOrganizationAdmin(organizationId: string) {
  const context = await requireOrganizationMember(organizationId);

  if (!context.membership.role.split(",").some((role) => role === "owner" || role === "admin")) {
    throw new OrganizationAccessError(403, "Workspace administrator access is required.");
  }

  return context;
}
