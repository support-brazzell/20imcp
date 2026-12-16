import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const textOption = text.nullable().optional();
const providerSchema = z.enum(["cloud-aws", "cloud-gcp", "cloud-20i"]);
const optimisationSchema = z.enum(["Default", "WordPress", "Magento", "WooCommerce", "Laravel", "Joomla", "NetCore", "NodeJS"]);

export class OrderCloudServer extends Tool {
  protected readonly name = "order_cloud_server";
  protected readonly config = {
    description: "Order a Cloud Server from 20i, AWS or GCP. This immediately charges the 20i account balance; check provider specifications and prices first.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      provider: providerSchema.describe("Cloud provider"),
      name: text.describe("Display name"), optimisation: optimisationSchema.describe("Optimisation profile"),
      resellerCloudBranded: z.boolean().describe("Show as reseller-branded; applies to 20i cloud"),
      spec: text.describe("Cloud Server spec identifier"), zone: text.describe("Data centre zone"),
      bandwidth: textOption.describe("Optional bandwidth allocation for AWS or GCP"),
      disk: textOption.describe("Optional disk allocation for AWS or GCP"),
      periodMonths: z.number().int().positive().safe().describe("Contract duration in months"),
      forUser: textOption.describe("Optional StackCP user tuple"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const bandwidth = textOption.parse(args.bandwidth);
    const disk = textOption.parse(args.disk);
    const forUser = textOption.parse(args.forUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addCloudServer`, {
      configuration: {
        mvpsName: text.parse(args.name), optimisation: optimisationSchema.parse(args.optimisation),
        resellerCloudBranded: z.boolean().parse(args.resellerCloudBranded), spec: text.parse(args.spec), zone: text.parse(args.zone),
        ...(bandwidth === undefined ? {} : { bandwidth }), ...(disk === undefined ? {} : { disk }),
      },
      periodMonths: z.number().int().positive().safe().parse(args.periodMonths), type: providerSchema.parse(args.provider),
      ...(forUser === undefined ? {} : { forUser }),
    }));
  }
}
