import type { AxiosInstance } from 'axios'
import type { AuthSession } from '@/domain/auth'
import type { AccountSummary, Transaction } from '@/domain/transaction'
import { API_PATHS } from '@/constants'

export interface BankRepository {
  login(email: string, password: string): Promise<AuthSession>
  register(input: {
    email: string
    password: string
    name: string
  }): Promise<AuthSession>
  getSummary(token: string): Promise<AccountSummary>
  listTransactions(token: string): Promise<Transaction[]>
  transfer(
    token: string,
    input: { toAccount: string; amount: number; description?: string },
  ): Promise<{ balance: number; transaction: Transaction }>
}

export function createBankRepository(client: AxiosInstance): BankRepository {
  const authHeader = (token: string) => ({
    headers: { Authorization: `Bearer ${token}` },
  })

  return {
    async login(email, password) {
      const { data } = await client.post<AuthSession>(
        API_PATHS.auth.login,
        {
          email,
          password,
        },
      )
      return data
    },

    async register(input) {
      const { data } = await client.post<AuthSession>(
        API_PATHS.auth.register,
        input,
      )
      return data
    },

    async getSummary(token) {
      const { data } = await client.get<AccountSummary>(
        API_PATHS.account.summary,
        authHeader(token),
      )
      return data
    },

    async listTransactions(token) {
      const { data } = await client.get<{ items: Transaction[] }>(
        API_PATHS.account.transactions,
        authHeader(token),
      )
      return data.items
    },

    async transfer(token, input) {
      const { data } = await client.post<{
        balance: number
        transaction: Transaction
      }>(API_PATHS.account.transfer, input, authHeader(token))
      return data
    },
  }
}
