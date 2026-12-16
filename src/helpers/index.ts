import { z } from "zod";

export const idSchema = z.string().min(1).refine(
  (value) => value !== "." && value !== ".." && !/[\\/]/.test(value),
  "Must be a single path segment",
);

export const subserviceStatusSchema = z.record(z.string().min(1), z.boolean());

export function pathID(value: unknown): string {
  return encodeURIComponent(idSchema.parse(value));
}

export function jsonResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}
