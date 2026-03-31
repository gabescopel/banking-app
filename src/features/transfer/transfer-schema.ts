import { z } from 'zod'
import { messages } from '@/messages'

const { validation } = messages

export const transferFormSchema = z.object({
  toAccount: z
    .string()
    .min(4, validation.transferToAccountMin)
    .regex(/^\d+$/, validation.transferToAccountDigits),
  amount: z
    .number({ invalid_type_error: validation.amountInvalidType })
    .finite(validation.amountFinite)
    .positive(validation.amountPositive)
    .max(1_000_000, validation.amountMax),
  description: z.string().max(120, validation.descriptionMax).optional(),
})

export type TransferFormValues = z.infer<typeof transferFormSchema>
