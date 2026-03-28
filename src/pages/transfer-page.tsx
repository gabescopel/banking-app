import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type TransferFormValues,
  transferFormSchema,
} from "@/features/transfer/transfer-schema";
import { formatBRL } from "@/lib/format-currency";
import { getErrorMessage } from "@/lib/get-error-message";
import {
  useAccountSummary,
  useTransferMutation,
} from "@/hooks/use-account-queries";

export function TransferPage() {
  const summary = useAccountSummary();
  const transfer = useTransferMutation();

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      toAccount: "",
      amount: 0,
      description: "",
    },
  });

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transferência</h1>
        <p className="text-muted-foreground">
          Saldo atual:{" "}
          {summary.isSuccess ? (
            <span className="font-medium text-foreground tabular-nums">
              {formatBRL(summary.data.balance)}
            </span>
          ) : (
            "…"
          )}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nova transferência</CardTitle>
          <CardDescription>
            Preencha os dados. O saldo é atualizado após confirmação (mock).
          </CardDescription>
        </CardHeader>
        <form
          onSubmit={form.handleSubmit((values: TransferFormValues) =>
            transfer.mutate(
              {
                toAccount: values.toAccount,
                amount: values.amount,
                description: values.description?.trim() || undefined,
              },
              {
                onSuccess: () => form.reset(),
              },
            ),
          )}
        >
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="toAccount">Conta de destino</Label>
              <Input
                id="toAccount"
                inputMode="numeric"
                placeholder="ex: 12345"
                {...form.register("toAccount")}
              />
              {form.formState.errors.toAccount && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.toAccount.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...form.register("amount", {
                  setValueAs: (v) =>
                    v === "" || v === undefined ? NaN : Number(v),
                })}
              />
              {form.formState.errors.amount && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Input
                id="description"
                placeholder="Identificação do pagamento"
                {...form.register("description")}
              />
              {form.formState.errors.description && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>
            {transfer.isError && (
              <p className="text-sm text-destructive">
                {getErrorMessage(
                  transfer.error,
                  "Não foi possível concluir a transferência.",
                )}
              </p>
            )}
            {transfer.isSuccess && (
              <p className="text-sm text-primary">
                Transferência realizada. Novo saldo:{" "}
                {formatBRL(transfer.data.balance)}.
              </p>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={transfer.isPending} className="w-full">
              {transfer.isPending ? "Processando…" : "Confirmar transferência"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
