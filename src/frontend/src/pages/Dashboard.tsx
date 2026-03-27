import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../backend";
import { AddTransactionSheet } from "../components/AddTransactionSheet";
import {
  useCategories,
  useDeleteTransaction,
  useFilteredTransactions,
  useMonthlyStats,
} from "../hooks/useQueries";
import {
  formatAmount,
  formatDate,
  getCategoryIcon,
  isCurrentMonth,
  monthLabel,
  nextMonth,
  prevMonth,
} from "../utils/helpers";

export function Dashboard() {
  const now = new Date();
  const [year, setYear] = useState(BigInt(now.getFullYear()));
  const [month, setMonth] = useState(BigInt(now.getMonth() + 1));
  const [showAdd, setShowAdd] = useState(false);

  const { data: stats, isLoading: statsLoading } = useMonthlyStats(year, month);
  const { data: transactions = [], isLoading: txLoading } =
    useFilteredTransactions(year, month);
  const { data: categories = [] } = useCategories();
  const deleteTransaction = useDeleteTransaction();

  const recentTx = [...transactions]
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
    .slice(0, 5);

  function handlePrev() {
    const p = prevMonth(year, month);
    setYear(p.year);
    setMonth(p.month);
  }
  function handleNext() {
    if (isCurrentMonth(year, month)) return;
    const n = nextMonth(year, month);
    setYear(n.year);
    setMonth(n.month);
  }

  async function handleDelete(tx: Transaction) {
    try {
      await deleteTransaction.mutateAsync(tx.id);
      toast.success("تم حذف المعاملة");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    }
  }

  const balance = stats?.balance ?? 0n;
  const totalIncome = stats?.totalIncome ?? 0n;
  const totalExpenses = stats?.totalExpenses ?? 0n;

  return (
    <div className="flex flex-col gap-4 pb-2">
      {/* Month Selector */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={handleNext}
          disabled={isCurrentMonth(year, month)}
          className="p-2 rounded-full hover:bg-accent disabled:opacity-30 transition-colors"
          data-ocid="dashboard.pagination_prev"
        >
          <ChevronLeft size={20} />
        </button>
        <motion.h2
          key={`${year}-${month}`}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-lg font-bold"
        >
          {monthLabel(year, month)}
        </motion.h2>
        <button
          type="button"
          onClick={handlePrev}
          className="p-2 rounded-full hover:bg-accent transition-colors"
          data-ocid="dashboard.pagination_next"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl p-6 card-glow relative overflow-hidden"
        data-ocid="dashboard.card"
      >
        <div className="absolute -top-8 -left-8 w-32 h-32 rounded-full income-bg opacity-30" />
        <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full expense-bg opacity-20" />

        <p className="text-muted-foreground text-sm mb-2 relative z-10">
          الرصيد المتاح
        </p>
        {statsLoading ? (
          <Skeleton
            className="h-12 w-48 mb-4"
            data-ocid="dashboard.loading_state"
          />
        ) : (
          <motion.p
            key={balance.toString()}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-foreground mb-5 relative z-10"
          >
            {formatAmount(balance)}
          </motion.p>
        )}

        <div className="grid grid-cols-2 gap-3 relative z-10">
          <div className="income-bg rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp size={14} className="income-text" />
              <span className="text-xs text-muted-foreground">المداخيل</span>
            </div>
            {statsLoading ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <p className="text-base font-bold income-text">
                {formatAmount(totalIncome)}
              </p>
            )}
          </div>
          <div className="expense-bg rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingDown size={14} className="expense-text" />
              <span className="text-xs text-muted-foreground">المصاريف</span>
            </div>
            {statsLoading ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <p className="text-base font-bold expense-text">
                {formatAmount(totalExpenses)}
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Savings mini card */}
      {stats && stats.savings > 0n && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="savings-bg rounded-xl p-4 flex items-center gap-3"
        >
          <span className="text-2xl">🏦</span>
          <div>
            <p className="text-xs text-muted-foreground">الادخار هذا الشهر</p>
            <p className="font-bold savings-text">
              {formatAmount(stats.savings)}
            </p>
          </div>
        </motion.div>
      )}

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base">آخر المعاملات</h3>
          {transactions.length > 5 && (
            <span className="text-xs text-muted-foreground">
              {transactions.length} معاملة
            </span>
          )}
        </div>

        {txLoading ? (
          <div
            className="flex flex-col gap-2"
            data-ocid="dashboard.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : recentTx.length === 0 ? (
          <div
            className="text-center py-10 text-muted-foreground"
            data-ocid="dashboard.empty_state"
          >
            <Wallet size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">لا توجد معاملات هذا الشهر</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recentTx.map((tx, i) => (
              <motion.div
                key={tx.id.toString()}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-xl p-3.5 flex items-center gap-3 group"
                data-ocid={`dashboard.item.${i + 1}`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                    tx.isIncome ? "income-bg" : "expense-bg"
                  }`}
                >
                  {getCategoryIcon(tx.category, categories)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {tx.category}
                  </p>
                  {tx.description && (
                    <p className="text-xs text-muted-foreground truncate">
                      {tx.description}
                    </p>
                  )}
                </div>
                <div className="text-left flex-shrink-0">
                  <p
                    className={`font-bold text-sm ${
                      tx.isIncome ? "income-text" : "expense-text"
                    }`}
                  >
                    {tx.isIncome ? "+" : "-"}
                    {formatAmount(tx.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(tx.timestamp)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(tx)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-destructive/20 transition-all"
                  data-ocid={`dashboard.delete_button.${i + 1}`}
                >
                  <span className="text-xs expense-text">✕</span>
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowAdd(true)}
        className="fixed left-4 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-card flex items-center justify-center z-30"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom) + 1rem)" }}
        data-ocid="dashboard.open_modal_button"
      >
        <Plus size={26} strokeWidth={2.5} />
      </motion.button>

      <AddTransactionSheet open={showAdd} onOpenChange={setShowAdd} />
    </div>
  );
}
