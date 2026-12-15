import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const periodSchema = z.enum(["Last1Hour", "Last24Hours", "Last7Days"]);

export class GetCDNCacheHitStatistics extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cdn_cache_hit_statistics";
  protected readonly config = {
    description: "Retrieve CDN cache hit and miss counts for a selected time period.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      period: periodSchema.describe("Time window for the statistics"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const period = periodSchema.parse(args.period);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/cdnStatsCacheHits`, { period }));
  }
}
