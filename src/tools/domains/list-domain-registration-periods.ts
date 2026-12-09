import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListDomainRegistrationPeriods extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_domain_registration_periods";
  protected readonly config = {
    description: "List the supported registration periods in years for each TLD.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/domain-period"));
  }
}
