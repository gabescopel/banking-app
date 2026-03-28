import type { InternalAxiosRequestConfig } from "axios";
import type { AuthSession } from "@/domain/auth";
import type { Transaction } from "@/domain/transaction";
import {
  applyMockTransfer,
  getMockBalance,
  getMockTransactions,
} from "@/infrastructure/mock-bank-state";

type AdapterResponse = {
  data: unknown;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: InternalAxiosRequestConfig;
};

function json(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AdapterResponse {
  return {
    data,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: { "content-type": "application/json" },
    config,
  };
}

function requireAuth(
  config: InternalAxiosRequestConfig,
): string | AdapterResponse {
  const auth = config.headers?.Authorization;
  const token =
    typeof auth === "string" && auth.startsWith("Bearer ")
      ? auth.slice(7)
      : null;
  if (!token) {
    return json(config, 401, { message: "Não autorizado" });
  }
  return token;
}

export async function mockAxiosAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AdapterResponse> {
  const method = (config.method ?? "get").toLowerCase();
  const url = String(config.url ?? "");

  if (method === "post" && url.endsWith("/auth/login")) {
    const raw = config.data;
    const body =
      typeof raw === "string"
        ? (JSON.parse(raw) as { email?: string; password?: string })
        : (raw as { email?: string; password?: string });
    const email = body?.email?.trim() || "usuario@exemplo.com";
    const session: AuthSession = {
      token: `mock-${btoa(email)}`,
      user: {
        id: "u1",
        email,
        name: email.split("@")[0] || "Cliente",
      },
    };
    return json(config, 200, session);
  }

  if (method === "get" && url.endsWith("/account/summary")) {
    const auth = requireAuth(config);
    if (typeof auth !== "string") return auth;
    return json(config, 200, {
      balance: getMockBalance(),
      currency: "BRL",
    });
  }

  if (method === "get" && url.endsWith("/account/transactions")) {
    const auth = requireAuth(config);
    if (typeof auth !== "string") return auth;
    return json(config, 200, { items: getMockTransactions() });
  }

  if (method === "post" && url.endsWith("/account/transfer")) {
    const auth = requireAuth(config);
    if (typeof auth !== "string") return auth;
    const raw = config.data;
    const body =
      typeof raw === "string"
        ? (JSON.parse(raw) as {
            toAccount?: string;
            amount?: number;
            description?: string;
          })
        : (raw as {
            toAccount?: string;
            amount?: number;
            description?: string;
          });
    const result = applyMockTransfer({
      toAccount: String(body?.toAccount ?? ""),
      amount: Number(body?.amount),
      description: body?.description,
    });
    if (!result.ok) {
      return json(config, 400, { message: result.error });
    }
    return json(config, 200, {
      balance: getMockBalance(),
      transaction: result.transaction as Transaction,
    });
  }

  return json(config, 404, { message: "Rota mock não encontrada" });
}
