import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, PiggyBank, Plus, Target } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { SavingsGoal } from "../backend";
import {
  useCreateSavingsGoal,
  useDeactivateSavingsGoal,
  useSavingsGoals,
  useUpdateSavingsGoal,
} from "../hooks/useQueries";
import {
  MONTHS_AR,
  formatAmount,
  getSavingsGoalName,
  setSavingsGoalName,
} from "../utils/helpers";

export function Savings() {
  const { data: goals = [], isLoading } = useSavingsGoals();
  const createGoal = useCreateSavingsGoal();
  const updateGoal = useUpdateSavingsGoal();
  const deactivateGoal = useDeactivateSavingsGoal();

  const [showCreate, setShowCreate] = useState(false);
  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");

  const [updateGoalId, setUpdateGoalId] = useState<bigint | null>(null);
  const [updateAmount, setUpdateAmount] = useState("");

  const activeGoals = goals.filter((g) => g.isActive);
  const completedGoals = goals.filter((g) => !g.isActive);

  async function handleCreateGoal() {
    if (!newGoalName || !newGoalTarget) {
      toast.error("يرجى إدخال اسم الهدف والمبلغ المستهدف");
      return;
    }
    const target = Number.parseFloat(newGoalTarget);
    if (Number.isNaN(target) || target <= 0) {
      toast.error("يرجى إدخال مبلغ صحيح");
      return;
    }
    const now = new Date();
    try {
      const id = await createGoal.mutateAsync({
        targetAmount: BigInt(Math.round(target * 100)),
        creationYear: BigInt(now.getFullYear()),
        creationMonth: BigInt(now.getMonth() + 1),
      });
      setSavingsGoalName(id, newGoalName);
      toast.success("تم إنشاء هدف الادخار بنجاح");
      setShowCreate(false);
      setNewGoalName("");
      setNewGoalTarget("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    }
  }

  async function handleUpdateSaved() {
    if (!updateGoalId || !updateAmount) return;
    const amount = Number.parseFloat(updateAmount);
    if (Number.isNaN(amount) || amount < 0) {
      toast.error("يرجى إدخال مبلغ صحيح");
      return;
    }
    try {
      await updateGoal.mutateAsync({
        goalId: updateGoalId,
        savedAmount: BigInt(Math.round(amount * 100)),
      });
      toast.success("تم تحديث المبلغ المدخر");
      setUpdateGoalId(null);
      setUpdateAmount("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    }
  }

  async function handleDeactivate(goalId: bigint) {
    try {
      await deactivateGoal.mutateAsync(goalId);
      toast.success("تم إغلاق الهدف");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حدث خطأ");
    }
  }

  function GoalCard({ goal, index }: { goal: SavingsGoal; index: number }) {
    const name = getSavingsGoalName(goal.id);
    const progress =
      goal.targetAmount > 0n
        ? Math.min(
            100,
            Math.round(
              (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100,
            ),
          )
        : 0;
    const remaining = goal.targetAmount - goal.savedAmount;
    const isComplete = progress >= 100;

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06 }}
        className="bg-card rounded-2xl p-4"
        data-ocid={`savings.item.${index + 1}`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="savings-bg p-2 rounded-xl">
              <Target size={18} className="savings-text" />
            </div>
            <div>
              <p className="font-bold text-sm">{name}</p>
              <p className="text-xs text-muted-foreground">
                {MONTHS_AR[Number(goal.creationMonth) - 1]}{" "}
                {goal.creationYear.toString()}
              </p>
            </div>
          </div>
          {isComplete ? (
            <span className="text-xs income-bg income-text px-2 py-0.5 rounded-full font-semibold">
              ✓ مكتمل
            </span>
          ) : (
            <span className="text-xs savings-bg savings-text px-2 py-1 rounded-full font-bold">
              {progress}%
            </span>
          )}
        </div>

        <div className="mb-3">
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>{formatAmount(goal.savedAmount)} مدخر</span>
            <span>الهدف: {formatAmount(goal.targetAmount)}</span>
          </div>
          <Progress value={progress} className="h-2.5 bg-muted" />
        </div>

        {!isComplete && remaining > 0n && (
          <p className="text-xs text-muted-foreground mb-3">
            المتبقي: {formatAmount(remaining)}
          </p>
        )}

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setUpdateGoalId(goal.id);
              setUpdateAmount((Number(goal.savedAmount) / 100).toString());
            }}
            className="flex-1 text-xs h-8"
            data-ocid={`savings.edit_button.${index + 1}`}
          >
            تحديث المبلغ
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDeactivate(goal.id)}
            className="text-xs h-8 expense-text hover:expense-bg"
            data-ocid={`savings.delete_button.${index + 1}`}
          >
            إغلاق
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">أهداف الادخار</h2>
        <Button
          size="sm"
          onClick={() => setShowCreate(true)}
          className="gap-1.5 bg-primary text-primary-foreground h-9"
          data-ocid="savings.open_modal_button"
        >
          <Plus size={16} />
          هدف جديد
        </Button>
      </div>

      {/* Total savings summary */}
      {activeGoals.length > 0 && (
        <div className="savings-bg rounded-xl p-4 flex items-center gap-3">
          <PiggyBank size={28} className="savings-text flex-shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">إجمالي المدخرات</p>
            <p className="font-bold savings-text">
              {formatAmount(
                activeGoals.reduce((s, g) => s + g.savedAmount, 0n),
              )}
            </p>
          </div>
          <div className="mr-auto text-left">
            <p className="text-xs text-muted-foreground">المستهدف</p>
            <p className="font-bold text-foreground text-sm">
              {formatAmount(
                activeGoals.reduce((s, g) => s + g.targetAmount, 0n),
              )}
            </p>
          </div>
        </div>
      )}

      {/* Goals List */}
      {isLoading ? (
        <div className="flex flex-col gap-3" data-ocid="savings.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : activeGoals.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="savings.empty_state"
        >
          <PiggyBank size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-semibold">لا توجد أهداف ادخار</p>
          <p className="text-sm mt-1">اضغط "هدف جديد" لبدء الادخار</p>
        </div>
      ) : (
        <AnimatePresence>
          {activeGoals.map((goal, i) => (
            <GoalCard key={goal.id.toString()} goal={goal} index={i} />
          ))}
        </AnimatePresence>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div className="mt-2">
          <p className="text-sm text-muted-foreground font-semibold mb-2">
            الأهداف المكتملة / المغلقة
          </p>
          {completedGoals.map((goal) => (
            <div
              key={goal.id.toString()}
              className="bg-card/50 rounded-xl p-3 mb-2 flex items-center justify-between opacity-60"
            >
              <span className="text-sm">{getSavingsGoalName(goal.id)}</span>
              <span className="text-xs text-muted-foreground">
                {formatAmount(goal.savedAmount)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Create Goal Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent
          className="bg-popover border-border w-[90vw] max-w-sm rounded-2xl"
          dir="rtl"
          data-ocid="savings.dialog"
        >
          <DialogHeader>
            <DialogTitle className="text-right">هدف ادخار جديد</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-2">
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                اسم الهدف
              </Label>
              <Input
                placeholder="مثال: رحلة صيفية"
                value={newGoalName}
                onChange={(e) => setNewGoalName(e.target.value)}
                className="bg-input border-border text-right"
                data-ocid="savings.input"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                المبلغ المستهدف (د.م)
              </Label>
              <Input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(e.target.value)}
                className="bg-input border-border text-right"
                data-ocid="savings.textarea"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setShowCreate(false)}
                className="flex-1"
                data-ocid="savings.cancel_button"
              >
                إلغاء
              </Button>
              <Button
                onClick={handleCreateGoal}
                disabled={createGoal.isPending}
                className="flex-1 bg-primary text-primary-foreground"
                data-ocid="savings.confirm_button"
              >
                {createGoal.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "إنشاء"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Update Saved Amount Dialog */}
      <Dialog
        open={!!updateGoalId}
        onOpenChange={(v) => {
          if (!v) setUpdateGoalId(null);
        }}
      >
        <DialogContent
          className="bg-popover border-border w-[90vw] max-w-sm rounded-2xl"
          dir="rtl"
          data-ocid="savings.modal"
        >
          <DialogHeader>
            <DialogTitle className="text-right">
              تحديث المبلغ المدخر
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-2">
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                المبلغ المدخر الحالي (د.م)
              </Label>
              <Input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={updateAmount}
                onChange={(e) => setUpdateAmount(e.target.value)}
                className="bg-input border-border text-right"
                data-ocid="savings.input"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setUpdateGoalId(null)}
                className="flex-1"
                data-ocid="savings.cancel_button"
              >
                إلغاء
              </Button>
              <Button
                onClick={handleUpdateSaved}
                disabled={updateGoal.isPending}
                className="flex-1 bg-primary text-primary-foreground"
                data-ocid="savings.save_button"
              >
                {updateGoal.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "حفظ"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
