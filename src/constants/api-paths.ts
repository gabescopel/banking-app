export const API_BASE_URL = '/api'

export const API_PATHS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
  account: {
    summary: '/account/summary',
    transactions: '/account/transactions',
    transfer: '/account/transfer',
  },
} as const
