import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { useBankRepository } from "@/context/bank-repository-context";

export const accountQueryKeys = {
  summary: ["account", "summary"] as const,
  transactions: ["account", "transactions"] as const,
};

export function useAccountSummary() {
  const token = useAuthStore((s) => s.token);
  const repo = useBankRepository();

  return useQuery({
    queryKey: accountQueryKeys.summary,
    queryFn: () => {
      if (!token) throw new Error("Sem sessão");
      return repo.getSummary(token);
    },
    enabled: Boolean(token),
  });
}

export function useTransactions() {
  const token = useAuthStore((s) => s.token);
  const repo = useBankRepository();

  return useQuery({
    queryKey: accountQueryKeys.transactions,
    queryFn: () => {
      if (!token) throw new Error("Sem sessão");
      return repo.listTransactions(token);
    },
    enabled: Boolean(token),
  });
}

export function useTransferMutation() {
  const token = useAuthStore((s) => s.token);
  const repo = useBankRepository();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      toAccount: string;
      amount: number;
      description?: string;
    }) => {
      if (!token) throw new Error("Sem sessão");
      return repo.transfer(token, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountQueryKeys.summary });
      void queryClient.invalidateQueries({
        queryKey: accountQueryKeys.transactions,
      });
    },
  });
}
