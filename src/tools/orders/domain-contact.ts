import { z } from "zod";

const text = z.string();
export const domainContactSchema = z.strictObject({
  address: text, cc: text, city: text, email: text, name: text, organisation: text,
  pc: text, telephone: text, sp: text.nullable().optional(),
  extension: z.record(z.string(), z.json()).nullable().optional(),
});
