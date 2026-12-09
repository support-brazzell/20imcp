import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDiskUsageReport extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_disk_usage_report";
  protected readonly config = {
    description: "Retrieve a previously requested disk usage report.",
    inputSchema: { packageId: idSchema.describe("Package ID or domain on the package"), reportId: z.string().min(1).describe("Previously requested report ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.getDiskUsageReport(pathID(args.packageId), z.string().min(1).parse(args.reportId)));
  }
}
