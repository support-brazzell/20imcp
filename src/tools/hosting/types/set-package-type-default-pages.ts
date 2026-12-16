import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const html = z.string().nullable().optional();
const pagesSchema = z.strictObject({
  index: html, deactivated: html, unavailable: html, maintenanceLogin: html,
});

export class SetPackageTypeDefaultPages extends Tool {
  protected readonly name = "set_package_type_default_pages";
  protected readonly config = {
    description: "Replace a package type's custom default HTML pages. This can change pages displayed across packages of that type.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      packageTypeID: idSchema.describe("Package type ID"),
      pages: pagesSchema.describe("Custom page HTML; this replaces the existing custom pages"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const pages = pagesSchema.parse(args.pages);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/packageTypeBrand`, {
      packageid: idSchema.parse(args.packageTypeID),
      defaultPages: {
        ...(pages.index === undefined ? {} : { IndexPageHtml: pages.index }),
        ...(pages.deactivated === undefined ? {} : { DeactivatedPageHtml: pages.deactivated }),
        ...(pages.unavailable === undefined ? {} : { ServiceUnavailablePageHtml: pages.unavailable }),
        ...(pages.maintenanceLogin === undefined ? {} : { MaintenanceLoginPageHtml: pages.maintenanceLogin }),
      },
    }));
  }
}
