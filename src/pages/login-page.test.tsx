import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { BankRepositoryProvider } from "@/context/bank-repository-context";
import { resetMockBankState } from "@/infrastructure/mock-bank-state";
import { LoginPage } from "@/pages/login-page";
import { useAuthStore } from "@/stores/auth-store";

function renderLogin(initialPath = "/login") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BankRepositoryProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div data-testid="dashboard">Painel</div>} />
          </Routes>
        </MemoryRouter>
      </BankRepositoryProvider>
    </QueryClientProvider>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.removeItem("banking-auth");
    useAuthStore.setState({ token: null, user: null });
    resetMockBankState();
  });

  it("envia credenciais mock e redireciona para o painel com sessão persistida", async () => {
    const user = userEvent.setup();
    renderLogin();

    const email = screen.getByRole("textbox", { name: /e-mail/i });
    await user.clear(email);
    await user.type(email, "ana@banco.com");
    await user.type(screen.getByLabelText(/^senha$/i), "qualquer");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => {
      expect(screen.getByTestId("dashboard")).toBeInTheDocument();
    });

    const state = useAuthStore.getState();
    expect(state.token).toBeTruthy();
    expect(state.user?.email).toBe("ana@banco.com");
  });
});
