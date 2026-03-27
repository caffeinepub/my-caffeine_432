import type {
  BudgetStats,
  Category,
  SavingsGoal,
  Transaction,
} from "../backend";

const now = Date.now();
const ns = (offsetDays: number) =>
  BigInt((now - offsetDays * 86400000) * 1_000_000);

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 1n,
    category: "راتب",
    amount: 1200000n,
    isIncome: true,
    timestamp: ns(2),
    description: "راتب شهر مارس",
  },
  {
    id: 2n,
    category: "دخل إضافي",
    amount: 200000n,
    isIncome: true,
    timestamp: ns(4),
    description: "مشروع حر",
  },
  {
    id: 3n,
    category: "كراء",
    amount: 350000n,
    isIncome: false,
    timestamp: ns(1),
    description: "إيجار الشقة",
  },
  {
    id: 4n,
    category: "بنزين",
    amount: 45000n,
    isIncome: false,
    timestamp: ns(2),
    description: "محطة أكورا",
  },
  {
    id: 5n,
    category: "مشتريات",
    amount: 85000n,
    isIncome: false,
    timestamp: ns(3),
    description: "مارجان",
  },
  {
    id: 6n,
    category: "مصاريف أولاد",
    amount: 120000n,
    isIncome: false,
    timestamp: ns(5),
    description: "مصاريف مدرسة",
  },
  {
    id: 7n,
    category: "مطعم",
    amount: 32000n,
    isIncome: false,
    timestamp: ns(6),
    description: "عشاء عائلي",
  },
  {
    id: 8n,
    category: "كهرباء",
    amount: 28000n,
    isIncome: false,
    timestamp: ns(7),
    description: "فاتورة ريدال",
  },
  {
    id: 9n,
    category: "إنترنت",
    amount: 18000n,
    isIncome: false,
    timestamp: ns(8),
    description: "إنوي فايبر",
  },
  {
    id: 10n,
    category: "صحة",
    amount: 55000n,
    isIncome: false,
    timestamp: ns(10),
    description: "طبيب الأسرة",
  },
  {
    id: 11n,
    category: "ملابس",
    amount: 42000n,
    isIncome: false,
    timestamp: ns(12),
    description: "ملابس الأطفال",
  },
  {
    id: 12n,
    category: "ترفيه",
    amount: 25000n,
    isIncome: false,
    timestamp: ns(14),
    description: "سينما مع العائلة",
  },
];

export const MOCK_STATS: BudgetStats = {
  month: BigInt(new Date().getMonth() + 1),
  year: BigInt(new Date().getFullYear()),
  totalIncome: 1400000n,
  totalExpenses: 800000n,
  balance: 600000n,
  savings: 200000n,
};

export const MOCK_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 1n,
    isActive: true,
    targetAmount: 5000000n,
    savedAmount: 1800000n,
    creationYear: 2026n,
    creationMonth: 1n,
  },
  {
    id: 2n,
    isActive: true,
    targetAmount: 2000000n,
    savedAmount: 800000n,
    creationYear: 2026n,
    creationMonth: 2n,
  },
  {
    id: 3n,
    isActive: true,
    targetAmount: 1500000n,
    savedAmount: 600000n,
    creationYear: 2026n,
    creationMonth: 1n,
  },
];

export const MOCK_CATEGORIES: Category[] = [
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

// Goal names for mock data
if (typeof window !== "undefined") {
  const existing = JSON.parse(localStorage.getItem("goalNames") || "{}");
  if (!existing["1"]) existing["1"] = "قضاء إجازة العائلة";
  if (!existing["2"]) existing["2"] = "شراء سيارة جديدة";
  if (!existing["3"]) existing["3"] = "صندوق الطوارئ";
  localStorage.setItem("goalNames", JSON.stringify(existing));
}
