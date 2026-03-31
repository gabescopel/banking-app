export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  transfer: '/transfer',
} as const

export const ROUTE_SEGMENTS = {
  transfer: 'transfer',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]
