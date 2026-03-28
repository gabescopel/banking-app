import { z } from "zod";

export const transferFormSchema = z.object({
  toAccount: z
    .string()
    .min(4, "Informe a conta de destino (mín. 4 caracteres)")
    .regex(/^\d+$/, "Use apenas números na conta"),
  amount: z
    .number({ invalid_type_error: "Informe um valor" })
    .finite("Valor inválido")
    .positive("O valor deve ser maior que zero")
    .max(1_000_000, "Valor acima do limite permitido para esta simulação"),
  description: z.string().max(120, "Máximo 120 caracteres").optional(),
});

export type TransferFormValues = z.infer<typeof transferFormSchema>;
