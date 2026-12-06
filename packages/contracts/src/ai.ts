import { z } from "zod";

export const AiSurfaceSchema = z.enum(["OWNER_COPILOT", "STOREFRONT_HELPER"]);
export type AiSurface = z.infer<typeof AiSurfaceSchema>;

export const AiActionProposalSchema = z.object({
  id: z.string(),
  actionType: z.enum([
    "KHATA_UDHAAR",
    "KHATA_PAYMENT",
    "EXPENSE_RECORD",
    "REMINDER_DRAFT",
    "WHATSAPP_ORDER_DRAFT",
    "PRICE_UPDATE",
  ]),
  title: z.string(),
  summary: z.string(),
  amountPaisa: z.number().int().nonnegative().optional(),
  partyId: z.string().optional(),
  partyName: z.string().optional(),
  note: z.string().optional(),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).default("PENDING"),
});

export type AiActionProposal = z.infer<typeof AiActionProposalSchema>;

export const AiChatRequestSchema = z.object({
  surface: AiSurfaceSchema,
  locale: z.enum(["en", "ur"]).default("en"),
  message: z.string().min(1).max(2000),
  shopId: z.string().optional(),
  conversationId: z.string().optional(),
});

export type AiChatRequest = z.infer<typeof AiChatRequestSchema>;
