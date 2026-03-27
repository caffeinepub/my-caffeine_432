import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Category {
    icon: string;
    name: string;
    isDefault: boolean;
}
export interface UserProfile {
    name: string;
    language: string;
}
export type Year = bigint;
export type Time = bigint;
export interface SavingGoalInput {
    creationYear: Year;
    targetAmount: bigint;
    creationMonth: Month;
}
export interface CategoryInput {
    icon: string;
    name: string;
    isDefault: boolean;
}
export interface BudgetStats {
    month: Month;
    balance: bigint;
    year: Year;
    totalIncome: bigint;
    totalExpenses: bigint;
    savings: bigint;
}
export type Month = bigint;
export interface Transaction {
    id: TransactionId;
    description?: string;
    timestamp: Time;
    category: string;
    amount: bigint;
    isIncome: boolean;
}
export type TransactionId = bigint;
export type SavingsGoalId = bigint;
export interface TransactionInput {
    description?: string;
    category: string;
    amount: bigint;
    isIncome: boolean;
}
export interface SavingsGoal {
    id: SavingsGoalId;
    isActive: boolean;
    creationYear: Year;
    targetAmount: bigint;
    creationMonth: Month;
    savedAmount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addTransaction(input: TransactionInput): Promise<TransactionId>;
    addUserCategory(category: CategoryInput): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSavingsGoal(input: SavingGoalInput): Promise<SavingsGoalId>;
    deactivateSavingsGoal(goalId: SavingsGoalId): Promise<void>;
    deleteTransaction(id: TransactionId): Promise<void>;
    deleteUserCategory(categoryName: string): Promise<void>;
    filterTransactionsByMonth(year: bigint, month: Month): Promise<Array<Transaction>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDefaultCategories(): Promise<Array<Category>>;
    getMonthlyStats(year: bigint, month: Month): Promise<BudgetStats>;
    getMonthlyStatsByUser(user: Principal, year: bigint, month: Month): Promise<BudgetStats>;
    getSavingsGoals(): Promise<Array<SavingsGoal>>;
    getTransactions(): Promise<Array<Transaction>>;
    getTransactionsByUser(user: Principal): Promise<Array<Transaction>>;
    getUserCategories(): Promise<Array<Category>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    mapTransactionById(transactions: Array<Transaction>, id: TransactionId): Promise<Transaction | null>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateSavingsGoal(goalId: SavingsGoalId, savedAmount: bigint): Promise<void>;
}
