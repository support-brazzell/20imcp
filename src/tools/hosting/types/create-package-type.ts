import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const html = z.string().nullable().optional();
const pagesSchema = z.strictObject({ index: html, deactivated: html, unavailable: html });
const limitsSchema = z.record(z.string(), z.json());
const extraSchema = z.strictObject({ phpVersion: z.string(), temporaryURLDomain: z.string() }).nullable().optional();
const emailSchema = z.strictObject({ from: z.string(), subject: z.string(), data: z.string() }).nullable().optional();
const appsSchema = z.array(z.string()).nullable().optional();
const textOption = z.string().nullable().optional();

export class CreatePackageType extends Tool {
  protected readonly name = "create_package_type";
  protected readonly config = {
    description: "Create a hosting package type with its limits, default pages, and optional installation and email settings.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      label: z.string().min(1).describe("Customer-facing type label"), platform: z.string().min(1).describe("Base operating system"),
      limits: limitsSchema.describe("Map of limit codes to values"), pages: pagesSchema.describe("Default HTML pages"),
      installApps: appsSchema.describe("Optional application codes to install automatically"),
      welcomeEmail: emailSchema.describe("Optional welcome email settings"),
      passwordResetEmail: textOption.describe("Optional password reset email content"),
      extraData: extraSchema.describe("Optional PHP version and temporary URL domain"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const pages = pagesSchema.parse(args.pages);
    const installApps = appsSchema.parse(args.installApps);
    const welcomeEmail = emailSchema.parse(args.welcomeEmail);
    const passwordResetEmail = textOption.parse(args.passwordResetEmail);
    const extraData = extraSchema.parse(args.extraData);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/packageTypes`, {
      label: z.string().min(1).parse(args.label), platform: z.string().min(1).parse(args.platform),
      limit: limitsSchema.parse(args.limits),
      defaultPages: {
        ...(pages.index === undefined ? {} : { IndexPageHtml: pages.index }),
        ...(pages.deactivated === undefined ? {} : { DeactivatedPageHtml: pages.deactivated }),
        ...(pages.unavailable === undefined ? {} : { ServiceUnavailablePageHtml: pages.unavailable }),
      },
      ...(installApps === undefined ? {} : { installApps }),
      ...(welcomeEmail === undefined ? {} : { welcomeEmail }),
      ...(passwordResetEmail === undefined ? {} : { passwordResetEmail }),
      ...(extraData === undefined ? {} : { extraData: extraData === null ? null : { phpVersion: extraData.phpVersion, temporaryUrlDomain: extraData.temporaryURLDomain } }),
    }));
  }
}
