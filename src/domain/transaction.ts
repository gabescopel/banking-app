export type TransactionType = "credit" | "debit";

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  date: string;
}

export interface AccountSummary {
  balance: number;
  currency: string;
}
