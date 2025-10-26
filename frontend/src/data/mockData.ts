import { HouseholdMember, Income, Expense, Savings } from "@/types";

// Mock data for development and testing
export const mockMembers: HouseholdMember[] = [
  {
    id: "matt-id",
    name: "Matt",
    email: "matt@example.com",
    isActive: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "coral-id",
    name: "Coral",
    email: "coral@example.com",
    isActive: true,
    createdAt: new Date("2024-01-01"),
  },
];

export const mockIncome: Income[] = [
  {
    id: "matt-salary-id",
    memberId: "matt-id",
    amount: 4566.6,
    description: "Matt Salary",
    category: "salary",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "coral-salary-id",
    memberId: "coral-id",
    amount: 2168.84,
    description: "Coral Salary",
    category: "salary",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "matt-pocket-money-id",
    memberId: "matt-id",
    amount: 10.0,
    description: "Matt Pocket Money",
    category: "other",
    frequency: "weekly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
];

export const mockExpenses: Expense[] = [
  {
    id: "mortgage-id",
    memberId: "matt-id", // Assuming Matt is responsible for the mortgage
    amount: 1614.5,
    description: "Household Mortgage",
    category: "housing",
    expenseType: "household",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "matt-phone-id",
    memberId: "matt-id",
    amount: 20.0,
    description: "Matt Phone",
    category: "utilities",
    expenseType: "member",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "house-insurance-id",
    memberId: "matt-id", // Assuming Matt is responsible for household insurance
    amount: 300.0,
    description: "Household House Insurance",
    category: "housing",
    expenseType: "household",
    frequency: "yearly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "coral-gym-id",
    memberId: "coral-id",
    amount: 30.0,
    description: "Coral Gym",
    category: "healthcare",
    expenseType: "member",
    frequency: "weekly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
];

export const mockSavings: Savings[] = [
  {
    id: "matt-isa-id",
    memberId: "matt-id",
    amount: 300.0,
    description: "Matt ISA",
    category: "investment",
    savingsType: "personal",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "coral-isa-id",
    memberId: "coral-id",
    amount: 300.0,
    description: "Coral ISA",
    category: "investment",
    savingsType: "personal",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "joint-savings-id",
    memberId: "household",
    amount: 800.0,
    description: "Joint Savings",
    category: "other",
    savingsType: "joint",
    frequency: "monthly",
    date: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
  },
];
