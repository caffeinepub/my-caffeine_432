import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddTransaction, useCategories } from "../hooks/useQueries";
import { DEFAULT_CATEGORIES } from "../utils/helpers";

interface AddTransactionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddTransactionSheet({
  open,
  onOpenChange,
}: AddTransactionSheetProps) {
  const [isIncome, setIsIncome] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const { data: categories = DEFAULT_CATEGORIES } = useCategories();
  const addTransaction = useAddTransaction();

  const incomeCategories = categories.filter(
    (c) => c.name === "راتب" || c.name === "دخل إضافي",
  );
  const expenseCategories = categories.filter(
    (c) => c.name !== "راتب" && c.name !== "دخل إضافي",
  );
  const visibleCategories = isIncome ? incomeCategories : expenseCategories;

  function reset() {
    setAmount("");
    setCategory("");
    setDescription("");
    setIsIncome(false);
  }

  async function handleSubmit() {
    if (!amount || !category) {
      toast.error("يرجى إدخال المبلغ والفئة");
      return;
    }
    const amountNum = Number.parseFloat(amount);
    if (Number.isNaN(amountNum) || amountNum <= 0) {
      toast.error("يرجى إدخال مبلغ صحيح");
      return;
    }
    try {
      await addTransaction.mutateAsync({
        amount: BigInt(Math.round(amountNum * 100)),
        category,
        isIncome,
        description: description || undefined,
      });
      toast.success(
        isIncome ? "تمت إضافة الدخل بنجاح" : "تمت إضافة المصروف بنجاح",
      );
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) reset();
      }}
    >
      <SheetContent
        side="bottom"
        className="bg-popover border-t border-border rounded-t-2xl pb-8 px-5"
        dir="rtl"
        data-ocid="add_transaction.sheet"
      >
        <SheetHeader className="mb-5">
          <SheetTitle className="text-right font-bold text-xl">
            معاملة جديدة
          </SheetTitle>
        </SheetHeader>

        {/* Income / Expense Toggle */}
        <div
          className="flex rounded-xl overflow-hidden border border-border mb-5"
          data-ocid="add_transaction.toggle"
        >
          <button
            type="button"
            className={`flex-1 py-3 text-sm font-bold transition-colors ${
              !isIncome ? "expense-bg expense-text" : "text-muted-foreground"
            }`}
            onClick={() => {
              setIsIncome(false);
              setCategory("");
            }}
          >
            🔴 مصروف
          </button>
          <button
            type="button"
            className={`flex-1 py-3 text-sm font-bold transition-colors ${
              isIncome ? "income-bg income-text" : "text-muted-foreground"
            }`}
            onClick={() => {
              setIsIncome(true);
              setCategory("");
            }}
          >
            🟢 دخل
          </button>
        </div>

        {/* Amount */}
        <div className="mb-4">
          <Label className="text-sm text-muted-foreground mb-1.5 block">
            المبلغ (د.م)
          </Label>
          <Input
            type="number"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="text-xl font-bold h-14 bg-input border-border text-right"
            data-ocid="add_transaction.input"
          />
        </div>

        {/* Category */}
        <div className="mb-4">
          <Label className="text-sm text-muted-foreground mb-2 block">
            الفئة
          </Label>
          <div className="grid grid-cols-4 gap-2">
            {visibleCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                  category === cat.name
                    ? isIncome
                      ? "income-bg income-border border"
                      : "expense-bg expense-border border"
                    : "bg-card border-border"
                }`}
                data-ocid="add_transaction.select"
              >
                <span className="text-xl">{cat.icon}</span>
                <span className="text-xs text-center leading-tight line-clamp-1">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <Label className="text-sm text-muted-foreground mb-1.5 block">
            الوصف (اختياري)
          </Label>
          <Input
            placeholder="أضف وصفاً..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-input border-border text-right"
            data-ocid="add_transaction.textarea"
          />
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={addTransaction.isPending || !amount || !category}
          className={`w-full h-13 text-lg font-bold rounded-xl ${
            isIncome
              ? "bg-primary/90 hover:bg-primary text-primary-foreground"
              : "bg-destructive/90 hover:bg-destructive text-destructive-foreground"
          }`}
          data-ocid="add_transaction.submit_button"
        >
          {addTransaction.isPending ? (
            <>
              <Loader2 className="ml-2 h-4 w-4 animate-spin" /> جارٍ الحفظ...
            </>
          ) : (
            `حفظ ${isIncome ? "الدخل" : "المصروف"}`
          )}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
