import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const directorySchema = z.string().nullable().optional();

export class RequestPackageDiskUsageReport extends Tool {
  protected readonly name = "request_package_disk_usage_report";
  protected readonly config = {
    description: "Queue a disk usage report and return its report ID for later retrieval.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      subDirectory: directorySchema.describe("Subdirectory to analyse; omit for the full home directory"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const subDirectory = directorySchema.parse(args.subDirectory);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/requestDiskUsage`, subDirectory === undefined ? {} : { subDirectory }));
  }
}
