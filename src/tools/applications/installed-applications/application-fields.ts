import { z } from "zod";

export const applicationFields = {
  domain: z.string().min(1),
  environment: z.string().min(1),
  interpreter: z.string().min(1),
  mode: z.string().min(1),
  name: z.string().min(1),
  path: z.string().min(1).refine(
    (value) => !value.split(/[\\/]/).includes(".."),
    "Application path must not contain '..' segments",
  ),
  script: z.string().min(1),
  typeCode: z.string().min(1),
};

export const applicationSchema = z.object(applicationFields);
