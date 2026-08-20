import { z } from "zod";

export const sepayWebhookSchema = z.object({
  id: z.union([z.number(), z.string()]).transform((val) => String(val)),
  gateway: z.string().optional().nullable(),
  transactionDate: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  code: z.string().optional().nullable(),
  content: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  transferType: z.string().optional().nullable(),
  transferAmount: z.number().optional().nullable(),
  amount: z.number().optional().nullable(),
  accumulated: z.number().optional().nullable(),
  referenceCode: z.union([z.number(), z.string()]).optional().nullable(),
});

export type SepayWebhookPayload = z.infer<typeof sepayWebhookSchema>;
