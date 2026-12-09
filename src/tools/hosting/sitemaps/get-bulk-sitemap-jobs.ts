import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class GetBulkSitemapJobs extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_bulk_sitemap_jobs";
  protected readonly config = {
    description: "Retrieve the latest sitemap generation jobs for multiple packages without starting new jobs.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.getBulkSitemapJobs());
  }
}
