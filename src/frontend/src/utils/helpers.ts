import type { Category, Transaction } from "../backend";

export const MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "إبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

export const DEFAULT_CATEGORIES: Category[] = [
  { name: "راتب", icon: "💰", isDefault: true },
  { name: "دخل إضافي", icon: "➕", isDefault: true },
  { name: "كراء", icon: "🏠", isDefault: true },
  { name: "بنزين", icon: "⛽", isDefault: true },
  { name: "سيارة", icon: "🚗", isDefault: true },
  { name: "مصاريف أولاد", icon: "👶", isDefault: true },
  { name: "مشتريات", icon: "🛒", isDefault: true },
  { name: "كهرباء", icon: "⚡", isDefault: true },
  { name: "ماء", icon: "💧", isDefault: true },
  { name: "إنترنت", icon: "📶", isDefault: true },
  { name: "مطعم", icon: "🍽️", isDefault: true },
  { name: "صحة", icon: "🏥", isDefault: true },
  { name: "ترفيه", icon: "🎭", isDefault: true },
  { name: "ملابس", icon: "👗", isDefault: true },
  { name: "أخرى", icon: "📦", isDefault: true },
];

export function formatAmount(amount: bigint, currency = "د.م"): string {
  const num = Number(amount) / 100;
  return `${num.toLocaleString("ar-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

export function formatAmountShort(amount: bigint): string {
  const num = Number(amount) / 100;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}م`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}ك`;
  return num.toFixed(0);
}

export function timestampToDate(timestamp: bigint): Date {
  return new Date(Number(timestamp) / 1_000_000);
}

export function formatDate(timestamp: bigint): string {
  const date = timestampToDate(timestamp);
  return date.toLocaleDateString("ar-MA", { day: "numeric", month: "long" });
}

export function groupTransactionsByDate(
  transactions: Transaction[],
): Record<string, Transaction[]> {
  const groups: Record<string, Transaction[]> = {};
  const sorted = [...transactions].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp),
  );
  for (const t of sorted) {
    const date = timestampToDate(t.timestamp);
    const key = date.toLocaleDateString("ar-MA", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  }
  return groups;
}

export function getCategoryIcon(
  categoryName: string,
  categories: Category[],
): string {
  const cat = categories.find((c) => c.name === categoryName);
  return cat?.icon ?? "📦";
}

export function getCurrentMonthYear(): { month: number; year: number } {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export function prevMonth(
  year: bigint,
  month: bigint,
): { year: bigint; month: bigint } {
  if (month === 1n) return { year: year - 1n, month: 12n };
  return { year, month: month - 1n };
}

export function nextMonth(
  year: bigint,
  month: bigint,
): { year: bigint; month: bigint } {
  if (month === 12n) return { year: year + 1n, month: 1n };
  return { year, month: month + 1n };
}

export function monthLabel(year: bigint, month: bigint): string {
  return `${MONTHS_AR[Number(month) - 1]} ${year}`;
}

export function isCurrentMonth(year: bigint, month: bigint): boolean {
  const now = new Date();
  return (
    Number(year) === now.getFullYear() && Number(month) === now.getMonth() + 1
  );
}

export function getSavingsGoalName(goalId: bigint): string {
  try {
    const names = JSON.parse(localStorage.getItem("goalNames") || "{}");
    return names[goalId.toString()] || `هدف ${goalId}`;
  } catch {
    return `هدف ${goalId}`;
  }
}

export function setSavingsGoalName(goalId: bigint, name: string): void {
  try {
    const names = JSON.parse(localStorage.getItem("goalNames") || "{}");
    names[goalId.toString()] = name;
    localStorage.setItem("goalNames", JSON.stringify(names));
  } catch {
    // ignore
  }
}

export const CHART_COLORS = [
  "#2dd4a8",
  "#f4735a",
  "#f4c842",
  "#a78bfa",
  "#60a5fa",
  "#fb923c",
  "#34d399",
  "#f472b6",
  "#38bdf8",
  "#facc15",
  "#4ade80",
  "#e879f9",
];
