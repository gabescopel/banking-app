import type { Transaction } from "@/domain/transaction";

/** In-memory mock “backend” — single account (KISS for demo). */
const initialTransactions: Transaction[] = [
  {
    id: "t1",
    type: "credit",
    description: "Salário",
    amount: 3500,
    date: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "t2",
    type: "debit",
    description: "Supermercado",
    amount: 187.42,
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: "t3",
    type: "debit",
    description: "Assinatura streaming",
    amount: 39.9,
    date: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

let balance = 5272.68;
let transactions: Transaction[] = [...initialTransactions];

export function getMockBalance(): number {
  return balance;
}

export function getMockTransactions(): Transaction[] {
  return [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function applyMockTransfer(params: {
  amount: number;
  toAccount: string;
  description?: string;
}): { ok: true; transaction: Transaction } | { ok: false; error: string } {
  if (params.amount <= 0) {
    return { ok: false, error: "Valor inválido" };
  }
  if (params.amount > balance) {
    return { ok: false, error: "Saldo insuficiente" };
  }
  const id = `t-${Date.now()}`;
  const transaction: Transaction = {
    id,
    type: "debit",
    description:
      params.description?.trim() ||
      `Transferência para ${params.toAccount}`,
    amount: params.amount,
    date: new Date().toISOString(),
  };
  balance -= params.amount;
  transactions = [transaction, ...transactions];
  return { ok: true, transaction };
}

/** For tests — reset deterministic state */
export function resetMockBankState(): void {
  balance = 5272.68;
  transactions = [...initialTransactions];
}
