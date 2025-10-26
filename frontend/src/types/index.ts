import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

// Household Finance App Types
export interface HouseholdMember {
  id: string;
  name: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Income {
  id: string;
  memberId: string;
  amount: number;
  description: string;
  category: "salary" | "freelance" | "investment" | "business" | "other";
  frequency:
    | "weekly"
    | "bi-weekly"
    | "monthly"
    | "quarterly"
    | "yearly"
    | "one-time";
  date: Date;
  createdAt: Date;
}

export interface Expense {
  id: string;
  memberId: string;
  amount: number;
  description: string;
  category:
    | "housing"
    | "food"
    | "transportation"
    | "utilities"
    | "healthcare"
    | "entertainment"
    | "shopping"
    | "education"
    | "other";
  expenseType: "household" | "member";
  frequency:
    | "weekly"
    | "bi-weekly"
    | "monthly"
    | "quarterly"
    | "yearly"
    | "one-time";
  date: Date;
  createdAt: Date;
}

export interface Savings {
  id: string;
  memberId: string;
  amount: number;
  description: string;
  category:
    | "emergency"
    | "retirement"
    | "vacation"
    | "education"
    | "home"
    | "car"
    | "investment"
    | "other";
  savingsType: "personal" | "joint";
  frequency:
    | "weekly"
    | "bi-weekly"
    | "monthly"
    | "quarterly"
    | "yearly"
    | "one-time";
  date: Date;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  color: string;
  icon?: string;
}

export interface BillSplittingConfig {
  id: string;
  name: string;
  type: "equal" | "income_ratio";
  isDefault: boolean;
  createdAt: Date;
}

export interface MemberFinancialSummary {
  memberId: string;
  memberName: string;
  totalIncome: number;
  totalExpenses: number;
  sharedExpenses: number;
  personalExpenses: number;
  totalSavings: number;
  personalSavings: number;
  jointSavings: number;
  remainingMoney: number;
  incomeRatio: number;
}
export interface IncomeSharingConfig {
  isEnabled: boolean;
  createdAt: Date;
}

export interface SavingsSplittingConfig {
  method: "equal" | "income_ratio";
  createdAt: Date;
}
