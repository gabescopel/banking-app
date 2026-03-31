import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { BankRepositoryProvider } from '@/context/bank-repository'
import { DEMO_USER, ROUTES, STORAGE_KEYS } from '@/constants'
import { resetMockAuthUsers } from '@/infrastructure/mock-auth-state'
import { resetMockBankState } from '@/infrastructure/mock-bank-state'
import { messages } from '@/messages'
import { LoginPage } from '@/pages/login-page'
import { useAuthStore } from '@/stores/auth-store'

function renderLogin(initialPath = ROUTES.login) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <BankRepositoryProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route
              path={ROUTES.home}
              element={<div data-testid='dashboard'>{messages.dashboard.title}</div>}
            />
          </Routes>
        </MemoryRouter>
      </BankRepositoryProvider>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEYS.authPersist)
    useAuthStore.setState({ token: null, user: null })
    resetMockBankState()
    resetMockAuthUsers()
  })

  it('envia credenciais mock e redireciona para o painel com sessão persistida', async () => {
    const user = userEvent.setup()
    renderLogin()

    const email = screen.getByRole('textbox', { name: /e-mail/i })
    await user.clear(email)
    await user.type(email, DEMO_USER.email)
    await user.type(screen.getByLabelText(/^senha$/i), DEMO_USER.password)
    await user.click(
      screen.getByRole('button', { name: messages.auth.login.submit }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    const state = useAuthStore.getState()
    expect(state.token).toBeTruthy()
    expect(state.user?.email).toBe(DEMO_USER.email)
  })
})
