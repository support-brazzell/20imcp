import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetWebsiteTurboService extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_website_turbo_service";
  protected readonly config = {
    description: "Retrieve a Website Turbo service and its assigned package, if any.",
    inputSchema: { websiteTurboId: idSchema.describe("Website Turbo ID from list_website_turbo_services") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/website_turbo/${pathID(args.websiteTurboId)}`));
  }
}
