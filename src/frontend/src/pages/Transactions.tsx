import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../backend";
import { AddTransactionSheet } from "../components/AddTransactionSheet";
import {
  useCategories,
  useDeleteTransaction,
  useFilteredTransactions,
} from "../hooks/useQueries";
import {
  formatAmount,
  getCategoryIcon,
  groupTransactionsByDate,
  isCurrentMonth,
  monthLabel,
  nextMonth,
  prevMonth,
} from "../utils/helpers";

export function Transactions() {
  const now = new Date();
  const [year, setYear] = useState(BigInt(now.getFullYear()));
  const [month, setMonth] = useState(BigInt(now.getMonth() + 1));
  const [showAdd, setShowAdd] = useState(false);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  const { data: transactions = [], isLoading } = useFilteredTransactions(
    year,
    month,
  );
  const { data: categories = [] } = useCategories();
  const deleteTransaction = useDeleteTransaction();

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
    setDeletingId(tx.id);
    try {
      await deleteTransaction.mutateAsync(tx.id);
      toast.success("تم حذف المعاملة");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setDeletingId(null);
    }
  }

  const grouped = groupTransactionsByDate(transactions);
  const dateKeys = Object.keys(grouped);

  return (
    <div className="flex flex-col gap-4 pb-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleNext}
          disabled={isCurrentMonth(year, month)}
          className="p-2 rounded-full hover:bg-accent disabled:opacity-30 transition-colors"
          data-ocid="transactions.pagination_prev"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-lg font-bold">{monthLabel(year, month)}</h2>
        <button
          type="button"
          onClick={handlePrev}
          className="p-2 rounded-full hover:bg-accent transition-colors"
          data-ocid="transactions.pagination_next"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Summary Bar */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="income-bg rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">
              إجمالي المداخيل
            </p>
            <p className="font-bold income-text text-sm">
              {formatAmount(
                transactions
                  .filter((t) => t.isIncome)
                  .reduce((s, t) => s + t.amount, 0n),
              )}
            </p>
          </div>
          <div className="expense-bg rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">
              إجمالي المصاريف
            </p>
            <p className="font-bold expense-text text-sm">
              {formatAmount(
                transactions
                  .filter((t) => !t.isIncome)
                  .reduce((s, t) => s + t.amount, 0n),
              )}
            </p>
          </div>
        </div>
      )}

      {/* Transaction List */}
      {isLoading ? (
        <div
          className="flex flex-col gap-3"
          data-ocid="transactions.loading_state"
        >
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : dateKeys.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="transactions.empty_state"
        >
          <ArrowLeftRight size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-semibold">لا توجد معاملات</p>
          <p className="text-sm mt-1">اضغط + لإضافة معاملة جديدة</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4" data-ocid="transactions.list">
          <AnimatePresence>
            {dateKeys.map((dateKey, di) => (
              <motion.div
                key={dateKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: di * 0.04 }}
              >
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  {dateKey}
                </p>
                <div className="flex flex-col gap-2">
                  {grouped[dateKey].map((tx, i) => (
                    <motion.div
                      key={tx.id.toString()}
                      layout
                      exit={{ opacity: 0, x: -20, height: 0 }}
                      className="bg-card rounded-xl p-3.5 flex items-center gap-3"
                      data-ocid={`transactions.item.${di * 10 + i + 1}`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                          tx.isIncome ? "income-bg" : "expense-bg"
                        }`}
                      >
                        {getCategoryIcon(tx.category, categories)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{tx.category}</p>
                        {tx.description && (
                          <p className="text-xs text-muted-foreground truncate">
                            {tx.description}
                          </p>
                        )}
                      </div>
                      <p
                        className={`font-bold text-sm flex-shrink-0 ${
                          tx.isIncome ? "income-text" : "expense-text"
                        }`}
                      >
                        {tx.isIncome ? "+" : "-"}
                        {formatAmount(tx.amount)}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDelete(tx)}
                        disabled={deletingId === tx.id}
                        className="p-2 rounded-lg hover:expense-bg transition-colors flex-shrink-0"
                        data-ocid={`transactions.delete_button.${di * 10 + i + 1}`}
                      >
                        <Trash2 size={15} className="expense-text opacity-60" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* FAB */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowAdd(true)}
        className="fixed left-4 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-card flex items-center justify-center z-30"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom) + 1rem)" }}
        data-ocid="transactions.open_modal_button"
      >
        <Plus size={26} strokeWidth={2.5} />
      </motion.button>

      <AddTransactionSheet open={showAdd} onOpenChange={setShowAdd} />
    </div>
  );
}
