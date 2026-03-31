import type { InternalAxiosRequestConfig } from 'axios'
import type { Transaction } from '@/domain/transaction'
import { API_PATHS, DEFAULT_ACCOUNT_CURRENCY } from '@/constants'
import {
  authenticateMockUser,
  registerMockUser,
} from '@/infrastructure/mock-auth-state'
import {
  applyMockTransfer,
  getMockBalance,
  getMockTransactions,
} from '@/infrastructure/mock-bank-state'
import { messages } from '@/messages'

type AdapterResponse = {
  data: unknown
  status: number
  statusText: string
  headers: Record<string, string>
  config: InternalAxiosRequestConfig
}

function json(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AdapterResponse {
  return {
    data,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: { 'content-type': 'application/json' },
    config,
  }
}

function requireAuth(
  config: InternalAxiosRequestConfig,
): string | AdapterResponse {
  const auth = config.headers?.Authorization
  const token =
    typeof auth === 'string' && auth.startsWith('Bearer ')
      ? auth.slice(7)
      : null
  if (!token) {
    return json(config, 401, { message: messages.api.unauthorized })
  }
  return token
}

export async function mockAxiosAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AdapterResponse> {
  const method = (config.method ?? 'get').toLowerCase()
  const url = String(config.url ?? '')

  if (method === 'post' && url.endsWith(API_PATHS.auth.register)) {
    const raw = config.data
    const body =
      typeof raw === 'string'
        ? (JSON.parse(raw) as {
            email?: string
            password?: string
            name?: string
          })
        : (raw as { email?: string; password?: string; name?: string })
    const result = registerMockUser({
      email: String(body?.email ?? ''),
      password: String(body?.password ?? ''),
      name: String(body?.name ?? ''),
    })
    if (!result.ok) {
      return json(config, 409, { message: result.error })
    }
    return json(config, 201, result.session)
  }

  if (method === 'post' && url.endsWith(API_PATHS.auth.login)) {
    const raw = config.data
    const body =
      typeof raw === 'string'
        ? (JSON.parse(raw) as { email?: string; password?: string })
        : (raw as { email?: string; password?: string })
    const auth = authenticateMockUser(
      String(body?.email ?? ''),
      String(body?.password ?? ''),
    )
    if (!auth.ok) {
      return json(config, 401, { message: auth.error })
    }
    return json(config, 200, auth.session)
  }

  if (method === 'get' && url.endsWith(API_PATHS.account.summary)) {
    const auth = requireAuth(config)
    if (typeof auth !== 'string') return auth
    return json(config, 200, {
      balance: getMockBalance(),
      currency: DEFAULT_ACCOUNT_CURRENCY,
    })
  }

  if (method === 'get' && url.endsWith(API_PATHS.account.transactions)) {
    const auth = requireAuth(config)
    if (typeof auth !== 'string') return auth
    return json(config, 200, { items: getMockTransactions() })
  }

  if (method === 'post' && url.endsWith(API_PATHS.account.transfer)) {
    const auth = requireAuth(config)
    if (typeof auth !== 'string') return auth
    const raw = config.data
    const body =
      typeof raw === 'string'
        ? (JSON.parse(raw) as {
            toAccount?: string
            amount?: number
            description?: string
          })
        : (raw as {
            toAccount?: string
            amount?: number
            description?: string
          })
    const result = applyMockTransfer({
      toAccount: String(body?.toAccount ?? ''),
      amount: Number(body?.amount),
      description: body?.description,
    })
    if (!result.ok) {
      return json(config, 400, { message: result.error })
    }
    return json(config, 200, {
      balance: getMockBalance(),
      transaction: result.transaction as Transaction,
    })
  }

  return json(config, 404, { message: messages.api.notFound })
}
