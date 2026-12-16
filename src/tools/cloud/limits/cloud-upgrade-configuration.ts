import { z } from "zod";

export const cloudUpgradeConfigurationSchema = z.strictObject({
  cpu: z.number().int().positive().safe(),
  disk: z.number().int().positive().safe(),
  ram: z.number().int().positive().safe(),
  spec: z.string().min(1),
  zone: z.string().min(1),
});
