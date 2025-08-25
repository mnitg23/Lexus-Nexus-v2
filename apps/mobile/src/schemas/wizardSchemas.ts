import { z } from 'zod';

// PersonRef schemas
const userPersonSchema = z.object({
  kind: z.literal('user'),
  userId: z.string().min(1),
  handle: z.string().optional(),
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  ipi: z.string().optional(),
  pro: z.string().optional(),
  publisher: z.string().optional(),
});

const guestPersonSchema = z.object({
  kind: z.literal('guest'),
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  ipi: z.string().optional(),
  proStatus: z.enum(['yes', 'no', 'unknown']),
  pro: z.string().optional(),
  publisher: z.string().optional(),
}).refine(
  (data) => data.email || data.phone || data.ipi,
  {
    message: "Guest must have at least one of: email, phone, or IPI",
    path: ["email"]
  }
).refine(
  (data) => data.proStatus !== 'yes' || data.pro !== undefined,
  {
    message: "PRO field is required when PRO status is 'yes'",
    path: ["pro"]
  }
).refine(
  (data) => data.proStatus === 'yes' || !data.pro,
  {
    message: "PRO field must be empty when PRO status is not 'yes'",
    path: ["pro"]
  }
);

export const personRefSchema = z.discriminatedUnion('kind', [
  userPersonSchema,
  guestPersonSchema,
]);

// Wizard contributor schema
export const wizardContributorSchema = z.object({
  person: personRefSchema,
  role: z.enum(['Author', 'Composer', 'Author & Composer']),
  pct: z.number().min(0).max(100),
});

// Step schemas
export const step1Schema = z.object({
  title: z.string().min(1, "Title is required"),
  alternateTitles: z.array(z.string()),
  publicDomain: z.boolean().nullable(),
  released: z.boolean().nullable(),
});

export const step2Schema = z.array(wizardContributorSchema)
  .min(1, "At least one contributor is required")
  .refine(
    (contributors) => {
      const total = contributors.reduce((sum, c) => sum + c.pct, 0);
      return Math.abs(total - 100) < 0.01;
    },
    {
      message: "Total percentage must equal exactly 100%",
    }
  )
  .refine(
    (contributors) => {
      const seen = new Set();
      for (const contributor of contributors) {
        const person = contributor.person;
        
        // Check for userId duplicates
        if (person.kind === 'user') {
          if (seen.has(`user:${person.userId}`)) {
            return false;
          }
          seen.add(`user:${person.userId}`);
        }
        
        // Check for normalized contact duplicates
        if (person.email) {
          const normalizedEmail = person.email.toLowerCase().trim();
          if (seen.has(`email:${normalizedEmail}`)) {
            return false;
          }
          seen.add(`email:${normalizedEmail}`);
        }
        
        if (person.phone) {
          const normalizedPhone = person.phone.replace(/\D/g, '');
          if (seen.has(`phone:${normalizedPhone}`)) {
            return false;
          }
          seen.add(`phone:${normalizedPhone}`);
        }
        
        if (person.ipi) {
          const normalizedIpi = person.ipi.toUpperCase().trim();
          if (seen.has(`ipi:${normalizedIpi}`)) {
            return false;
          }
          seen.add(`ipi:${normalizedIpi}`);
        }
      }
      return true;
    },
    {
      message: "No duplicate contributors allowed (by userId, email, phone, or IPI)",
    }
  );

export const step3Schema = z.object({
  recordingSource: z.enum(['manual', 'none']).nullable(),
  isrc: z.string().optional(),
  recordingTitle: z.string().optional(),
  recordingArtist: z.string().optional(),
  releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).refine(
  (data) => {
    if (data.recordingSource === 'manual') {
      return data.isrc && data.recordingTitle && data.recordingArtist;
    }
    return true;
  },
  {
    message: "ISRC, recording title, and recording artist are required for manual recording source",
    path: ["isrc"]
  }
);

export const step4Schema = z.object({
  confirmed: z.boolean().refine(val => val === true, {
    message: "You must confirm to proceed",
  }),
});

export const wizardDraftSchema = z.object({
  draftVersion: z.number(),
  currentStep: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  lastSaved: z.string().optional(),
  step1: step1Schema,
  step2: z.object({
    contributors: step2Schema,
  }),
  step3: step3Schema,
  step4: step4Schema,
});