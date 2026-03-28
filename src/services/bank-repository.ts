import type { AxiosInstance } from "axios";
import type { AuthSession } from "@/domain/auth";
import type { AccountSummary, Transaction } from "@/domain/transaction";

/** Port — dependências de alto nível dependem desta abstração (DIP). */
export interface BankRepository {
  login(email: string, password: string): Promise<AuthSession>;
  getSummary(token: string): Promise<AccountSummary>;
  listTransactions(token: string): Promise<Transaction[]>;
  transfer(
    token: string,
    input: { toAccount: string; amount: number; description?: string },
  ): Promise<{ balance: number; transaction: Transaction }>;
}

export function createBankRepository(client: AxiosInstance): BankRepository {
  const authHeader = (token: string) => ({
    headers: { Authorization: `Bearer ${token}` },
  });

  return {
    async login(email, password) {
      const { data } = await client.post<AuthSession>("/auth/login", {
        email,
        password,
      });
      return data;
    },

    async getSummary(token) {
      const { data } = await client.get<AccountSummary>(
        "/account/summary",
        authHeader(token),
      );
      return data;
    },

    async listTransactions(token) {
      const { data } = await client.get<{ items: Transaction[] }>(
        "/account/transactions",
        authHeader(token),
      );
      return data.items;
    },

    async transfer(token, input) {
      const { data } = await client.post<{
        balance: number;
        transaction: Transaction;
      }>("/account/transfer", input, authHeader(token));
      return data;
    },
  };
}
