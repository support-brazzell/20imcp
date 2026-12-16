import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const refsSchema = z.union([z.string().min(1), z.array(z.string().min(1))]).nullable().optional();
const entrySchema = z.strictObject({
  delete: refsSchema,
  target: z.string().min(1).nullable().optional(),
});
const recordsSchema = z.record(z.string().min(1), entrySchema);

export class UpdateVPSReverseDNS extends Tool {
  protected readonly name = "update_vps_reverse_dns";
  protected readonly config = {
    description: "Create or replace VPS PTR records. Targets must already resolve to their IPs; changing reverse DNS can affect email delivery.",
    inputSchema: {
      vpsID: idSchema.describe("VPS ID"),
      records: recordsSchema.describe("Map keyed by IP address; use underscores instead of dots in IPv4 keys. Each entry specifies existing refs to delete and an optional new target."),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const records = recordsSchema.parse(args.records);
    const body = Object.fromEntries(Object.entries(records).map(([ip, entry]) => [ip, {
      ...(entry.delete === undefined ? {} : { delete: entry.delete }),
      ...(entry.target === undefined ? {} : { new: entry.target === null ? null : { target: entry.target } }),
    }]));
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/reverseDNS`, body));
  }
}
