import { z } from 'zod';

export const contributorRoleSchema = z.enum(['writer', 'producer', 'performer', 'publisher', 'other']);

export const songLifecycleStageSchema = z.enum([
  'draft',
  'split_pending', 
  'split_verified',
  'registered',
  'released',
  'archived'
]);

export const splitRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  role: contributorRoleSchema,
  pctBips: z.number().min(0).max(10000),
  email: z.string().email().optional(),
  pro: z.string().max(50).optional(),
  ipi: z.string().max(50).optional(),
  publisher: z.string().max(100).optional(),
  proStatus: z.enum(['yes', 'no', 'unknown']).optional(),
});

export const songSplitSheetSchema = z.object({
  rows: z.array(splitRowSchema),
  initiatorRowId: z.string().optional(),
  isNormalized: z.boolean(),
  lastNormalizedAt: z.string().optional(),
});

export const songRegistrationSchema = z.object({
  isrcCode: z.string().optional(),
  publishingRights: z.string().optional(),
  masterRights: z.string().optional(),
  registrationDate: z.string().optional(),
  registrationStatus: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export const songSchema = z.object({
  id: z.string(),
  title: z.string(),
  artists: z.array(z.string()),
  genre: z.string().optional(),
  duration: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  lifecycle: z.object({
    stage: songLifecycleStageSchema,
    stageHistory: z.array(z.object({
      stage: songLifecycleStageSchema,
      timestamp: z.string(),
      notes: z.string().optional(),
    })),
  }),
  splitSheet: songSplitSheetSchema,
  registration: songRegistrationSchema,
  metadata: z.object({
    bpm: z.number().optional(),
    key: z.string().optional(),
    recordingDate: z.string().optional(),
    notes: z.string().optional(),
  }).optional(),
});

export type Song = z.infer<typeof songSchema>;
export type SplitRow = z.infer<typeof splitRowSchema>;
export type SongSplitSheet = z.infer<typeof songSplitSheetSchema>;
export type SongRegistration = z.infer<typeof songRegistrationSchema>;
export type ContributorRole = z.infer<typeof contributorRoleSchema>;
export type SongLifecycleStage = z.infer<typeof songLifecycleStageSchema>;