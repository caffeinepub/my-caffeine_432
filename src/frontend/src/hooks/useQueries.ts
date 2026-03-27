import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SavingGoalInput, TransactionInput } from "../backend";
import {
  MOCK_CATEGORIES,
  MOCK_SAVINGS_GOALS,
  MOCK_STATS,
  MOCK_TRANSACTIONS,
} from "../data/mockData";
import { useActor } from "./useActor";

export function useTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return MOCK_TRANSACTIONS;
      try {
        return await actor.getTransactions();
      } catch {
        return MOCK_TRANSACTIONS;
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useFilteredTransactions(year: bigint, month: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions", "filtered", year.toString(), month.toString()],
    queryFn: async () => {
      if (!actor) {
        const now = new Date();
        if (
          Number(year) === now.getFullYear() &&
          Number(month) === now.getMonth() + 1
        ) {
          return MOCK_TRANSACTIONS;
        }
        return [];
      }
      try {
        return await actor.filterTransactionsByMonth(year, month);
      } catch {
        return [];
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useMonthlyStats(year: bigint, month: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["stats", year.toString(), month.toString()],
    queryFn: async () => {
      if (!actor) {
        const now = new Date();
        if (
          Number(year) === now.getFullYear() &&
          Number(month) === now.getMonth() + 1
        ) {
          return MOCK_STATS;
        }
        return {
          month,
          year,
          totalIncome: 0n,
          totalExpenses: 0n,
          balance: 0n,
          savings: 0n,
        };
      }
      try {
        return await actor.getMonthlyStats(year, month);
      } catch {
        return {
          month,
          year,
          totalIncome: 0n,
          totalExpenses: 0n,
          balance: 0n,
          savings: 0n,
        };
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useSixMonthStats(currentYear: bigint, currentMonth: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["stats6", currentYear.toString(), currentMonth.toString()],
    queryFn: async () => {
      const months: Array<{ year: bigint; month: bigint }> = [];
      let y = currentYear;
      let m = currentMonth;
      for (let i = 0; i < 6; i++) {
        months.unshift({ year: y, month: m });
        if (m === 1n) {
          y = y - 1n;
          m = 12n;
        } else m = m - 1n;
      }

      if (!actor) {
        const now = new Date();
        return months.map((p) => {
          const isCurrentM =
            Number(p.year) === now.getFullYear() &&
            Number(p.month) === now.getMonth() + 1;
          if (isCurrentM)
            return { ...MOCK_STATS, month: p.month, year: p.year };
          const factor = 0.7 + Math.random() * 0.6;
          return {
            month: p.month,
            year: p.year,
            totalIncome: BigInt(
              Math.round(Number(MOCK_STATS.totalIncome) * factor),
            ),
            totalExpenses: BigInt(
              Math.round(Number(MOCK_STATS.totalExpenses) * factor),
            ),
            balance: 0n,
            savings: 0n,
          };
        });
      }

      try {
        const results = await Promise.all(
          months.map((p) => actor.getMonthlyStats(p.year, p.month)),
        );
        return results;
      } catch {
        return months.map((p) => ({
          month: p.month,
          year: p.year,
          totalIncome: 0n,
          totalExpenses: 0n,
          balance: 0n,
          savings: 0n,
        }));
      }
    },
    enabled: !isFetching,
    staleTime: 60_000,
  });
}

export function useCategories() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return MOCK_CATEGORIES;
      try {
        const [defaults, user] = await Promise.all([
          actor.getDefaultCategories(),
          actor.getUserCategories(),
        ]);
        return [...defaults, ...user];
      } catch {
        return MOCK_CATEGORIES;
      }
    },
    enabled: !isFetching,
    staleTime: 60_000,
  });
}

export function useSavingsGoals() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["savingsGoals"],
    queryFn: async () => {
      if (!actor) return MOCK_SAVINGS_GOALS;
      try {
        return await actor.getSavingsGoals();
      } catch {
        return MOCK_SAVINGS_GOALS;
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TransactionInput) => {
      if (!actor) throw new Error("يجب تسجيل الدخول أولاً");
      return actor.addTransaction(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("يجب تسجيل الدخول أولاً");
      return actor.deleteTransaction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useCreateSavingsGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SavingGoalInput) => {
      if (!actor) throw new Error("يجب تسجيل الدخول أولاً");
      return actor.createSavingsGoal(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
    },
  });
}

export function useUpdateSavingsGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      goalId,
      savedAmount,
    }: { goalId: bigint; savedAmount: bigint }) => {
      if (!actor) throw new Error("يجب تسجيل الدخول أولاً");
      return actor.updateSavingsGoal(goalId, savedAmount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
    },
  });
}

export function useDeactivateSavingsGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (goalId: bigint) => {
      if (!actor) throw new Error("يجب تسجيل الدخول أولاً");
      return actor.deactivateSavingsGoal(goalId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
    },
  });
}
