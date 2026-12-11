import { z } from "zod";

export const discoveryModeSchema = z.enum(["DATABASE", "WEBSITE", "COMBINED"]);

export const createCampaignSchema = z.object({
  name: z.string().trim().min(1).max(120),
  discoveryMode: discoveryModeSchema,
  websiteUrl: z.url().refine((value) => ["http:", "https:"].includes(new URL(value).protocol), {
    message: "Website URL must use HTTP or HTTPS.",
  }).optional(),
}).strict().superRefine((campaign, context) => {
  if ((campaign.discoveryMode === "WEBSITE" || campaign.discoveryMode === "COMBINED") && !campaign.websiteUrl) {
    context.addIssue({
      code: "custom",
      path: ["websiteUrl"],
      message: "A business website is required for website-based discovery.",
    });
  }
});

export const prospectSearchSchema = z.object({
  query: z.string().trim().max(160).optional(),
  countryCodes: z.array(z.string().regex(/^[A-Z]{2}$/)).max(100).optional(),
  industries: z.array(z.string().trim().min(1).max(100)).max(100).optional(),
  jobTitles: z.array(z.string().trim().min(1).max(120)).max(100).optional(),
  employeeRanges: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().max(128).optional(),
}).strict();

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type ProspectSearchInput = z.infer<typeof prospectSearchSchema>;
