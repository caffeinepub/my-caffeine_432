import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2 } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useCategories,
  useFilteredTransactions,
  useSixMonthStats,
} from "../hooks/useQueries";
import {
  CHART_COLORS,
  MONTHS_AR,
  getCategoryIcon,
  getCurrentMonthYear,
} from "../utils/helpers";

export function Reports() {
  const { year, month } = getCurrentMonthYear();
  const { data: transactions = [], isLoading: txLoading } =
    useFilteredTransactions(BigInt(year), BigInt(month));
  const { data: categories = [] } = useCategories();
  const { data: sixMonthStats = [], isLoading: statsLoading } =
    useSixMonthStats(BigInt(year), BigInt(month));

  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of transactions.filter((t) => !t.isIncome)) {
      map[t.category] = (map[t.category] || 0) + Number(t.amount) / 100;
    }
    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
        icon: getCategoryIcon(name, categories),
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, categories]);

  const barData = useMemo(() => {
    return sixMonthStats.map((s) => ({
      name: MONTHS_AR[Number(s.month) - 1].slice(0, 3),
      مداخيل: Math.round(Number(s.totalIncome) / 100),
      مصاريف: Math.round(Number(s.totalExpenses) / 100),
    }));
  }, [sixMonthStats]);

  const totalExpenses = transactions
    .filter((t) => !t.isIncome)
    .reduce((s, t) => s + Number(t.amount), 0);

  const isLoading = txLoading || statsLoading;

  return (
    <div className="flex flex-col gap-5 pb-2">
      <h2 className="text-xl font-bold">التقارير المالية</h2>

      {/* Donut Chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl p-4"
        data-ocid="reports.panel"
      >
        <h3 className="font-bold mb-4">توزيع المصاريف حسب الفئة</h3>
        {isLoading ? (
          <Skeleton
            className="h-52 w-full rounded-xl"
            data-ocid="reports.loading_state"
          />
        ) : expenseByCategory.length === 0 ? (
          <div
            className="text-center py-10 text-muted-foreground"
            data-ocid="reports.empty_state"
          >
            <BarChart2 size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">لا توجد بيانات مصاريف هذا الشهر</p>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {expenseByCategory.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [
                    `${value.toLocaleString("ar-MA")} د.م`,
                    "",
                  ]}
                  contentStyle={{
                    background: "oklch(0.24 0.055 249)",
                    border: "1px solid oklch(0.32 0.055 249)",
                    borderRadius: "8px",
                    fontFamily: "Cairo",
                    color: "oklch(0.94 0.01 249)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex flex-col gap-2 mt-2">
              {expenseByCategory.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{
                      background: CHART_COLORS[i % CHART_COLORS.length],
                    }}
                  />
                  <span className="text-sm flex-1">
                    {item.icon} {item.name}
                  </span>
                  <span className="text-sm font-bold">
                    {item.value.toLocaleString("ar-MA")} د.م
                  </span>
                  <span className="text-xs text-muted-foreground">
                    (
                    {totalExpenses > 0
                      ? Math.round((item.value * 100 * 100) / totalExpenses)
                      : 0}
                    %)
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* Bar Chart - 6 months */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card rounded-2xl p-4"
      >
        <h3 className="font-bold mb-4">المداخيل والمصاريف (6 أشهر)</h3>
        {statsLoading ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barGap={4}>
              <XAxis
                dataKey="name"
                tick={{
                  fill: "oklch(0.56 0.03 249)",
                  fontFamily: "Cairo",
                  fontSize: 12,
                }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                formatter={(value: number) => [
                  `${value.toLocaleString("ar-MA")} د.م`,
                  "",
                ]}
                contentStyle={{
                  background: "oklch(0.24 0.055 249)",
                  border: "1px solid oklch(0.32 0.055 249)",
                  borderRadius: "8px",
                  fontFamily: "Cairo",
                  color: "oklch(0.94 0.01 249)",
                }}
              />
              <Legend
                wrapperStyle={{ fontFamily: "Cairo", fontSize: 12 }}
                iconType="circle"
                iconSize={8}
              />
              <Bar dataKey="مداخيل" fill="#2dd4a8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="مصاريف" fill="#f4735a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>
    </div>
  );
}
