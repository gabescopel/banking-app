import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBRL, formatDate } from "@/lib/format-currency";
import { useAccountSummary, useTransactions } from "@/hooks/use-account-queries";

export function DashboardPage() {
  const summary = useAccountSummary();
  const transactions = useTransactions();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Painel</h1>
        <p className="text-muted-foreground">
          Resumo da sua conta (dados simulados).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardDescription>Saldo disponível</CardDescription>
          <CardTitle className="text-4xl tabular-nums">
            {summary.isLoading && "…"}
            {summary.isSuccess && formatBRL(summary.data.balance)}
            {summary.isError && "—"}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transações recentes</CardTitle>
          <CardDescription>Últimos lançamentos na conta corrente</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.isLoading && (
            <p className="text-sm text-muted-foreground">Carregando…</p>
          )}
          {transactions.isError && (
            <p className="text-sm text-destructive">
              Não foi possível carregar as transações.
            </p>
          )}
          {transactions.isSuccess && transactions.data.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhuma transação ainda.
            </p>
          )}
          {transactions.isSuccess && transactions.data.length > 0 && (
            <ul className="divide-y rounded-md border">
              {transactions.data.map((t) => (
                <li
                  key={t.id}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{t.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(t.date)}
                    </p>
                  </div>
                  <p
                    className={
                      t.type === "credit"
                        ? "font-semibold text-primary tabular-nums"
                        : "font-semibold tabular-nums"
                    }
                  >
                    {t.type === "credit" ? "+" : "−"}
                    {formatBRL(t.amount)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
