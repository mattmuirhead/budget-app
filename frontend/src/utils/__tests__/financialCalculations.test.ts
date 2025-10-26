import {
  calculateMemberFinancialSummaries,
  calculateIncomeRatios,
  calculateSharedExpenseSplit,
  convertToMonthlyIncome,
  convertToTimePeriod,
  convertExpenseToMonthly,
  convertExpenseToTimePeriod,
} from "../financialCalculations";

import { HouseholdMember, Income, Expense, IncomeSharingConfig } from "@/types";

// Test data
const testMembers: HouseholdMember[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: "2",
    name: "Jane Doe",
    email: "jane@example.com",
    isActive: true,
    createdAt: new Date(),
  },
];

const testIncome: Income[] = [
  {
    id: "1",
    memberId: "1",
    amount: 5000,
    description: "Monthly Salary",
    category: "salary",
    frequency: "monthly",
    date: new Date(),
    createdAt: new Date(),
  },
  {
    id: "2",
    memberId: "2",
    amount: 3000,
    description: "Monthly Salary",
    category: "salary",
    frequency: "monthly",
    date: new Date(),
    createdAt: new Date(),
  },
];

const testExpenses: Expense[] = [
  {
    id: "1",
    memberId: "1",
    amount: 1200,
    description: "Rent Payment",
    category: "housing",
    expenseType: "household",
    frequency: "monthly",
    date: new Date(),
    createdAt: new Date(),
  },
  {
    id: "2",
    memberId: "2",
    amount: 300,
    description: "Grocery Shopping",
    category: "food",
    expenseType: "member",
    frequency: "weekly",
    date: new Date(),
    createdAt: new Date(),
  },
];

describe("Financial Calculations", () => {
  describe("convertToMonthlyIncome", () => {
    test("converts weekly income to monthly equivalent", () => {
      expect(convertToMonthlyIncome(100, "weekly")).toBeCloseTo(433); // 100 * 4.33
    });

    test("converts bi-weekly income to monthly equivalent", () => {
      expect(convertToMonthlyIncome(100, "bi-weekly")).toBeCloseTo(217); // 100 * 2.17
    });

    test("keeps monthly income unchanged", () => {
      expect(convertToMonthlyIncome(1000, "monthly")).toBe(1000);
    });

    test("converts quarterly income to monthly equivalent", () => {
      expect(convertToMonthlyIncome(3000, "quarterly")).toBe(1000); // 3000 / 3
    });

    test("converts yearly income to monthly equivalent", () => {
      expect(convertToMonthlyIncome(12000, "yearly")).toBe(1000); // 12000 / 12
    });

    test("returns 0 for one-time income", () => {
      expect(convertToMonthlyIncome(500, "one-time")).toBe(0);
    });
  });

  describe("convertToTimePeriod", () => {
    test("converts weekly to different time periods", () => {
      expect(convertToTimePeriod(100, "weekly", "monthly")).toBeCloseTo(433); // 100 * 4.33
      expect(convertToTimePeriod(100, "weekly", "yearly")).toBeCloseTo(5196); // 433 * 12
      expect(convertToTimePeriod(100, "weekly", "quarterly")).toBeCloseTo(1299); // 433 * 3
    });

    test("converts monthly to different time periods", () => {
      expect(convertToTimePeriod(1000, "monthly", "weekly")).toBeCloseTo(231); // 1000 / 4.33
      expect(convertToTimePeriod(1000, "monthly", "yearly")).toBe(12000); // 1000 * 12
      expect(convertToTimePeriod(1000, "monthly", "quarterly")).toBe(3000); // 1000 * 3
    });

    test("converts yearly to different time periods", () => {
      expect(convertToTimePeriod(12000, "yearly", "monthly")).toBe(1000); // 12000 / 12
      expect(convertToTimePeriod(12000, "yearly", "weekly")).toBeCloseTo(231); // 1000 / 4.33
      expect(convertToTimePeriod(12000, "yearly", "quarterly")).toBe(3000); // 1000 * 3
    });

    test("keeps same period unchanged", () => {
      expect(convertToTimePeriod(1000, "monthly", "monthly")).toBe(1000);
      expect(convertToTimePeriod(100, "weekly", "weekly")).toBeCloseTo(100);
    });
  });

  describe("convertExpenseToMonthly", () => {
    test("converts weekly expenses to monthly equivalent", () => {
      expect(convertExpenseToMonthly(100, "weekly")).toBeCloseTo(433); // 100 * 4.33
    });

    test("converts bi-weekly expenses to monthly equivalent", () => {
      expect(convertExpenseToMonthly(100, "bi-weekly")).toBeCloseTo(217); // 100 * 2.17
    });

    test("keeps monthly expenses unchanged", () => {
      expect(convertExpenseToMonthly(1000, "monthly")).toBe(1000);
    });

    test("converts quarterly expenses to monthly equivalent", () => {
      expect(convertExpenseToMonthly(3000, "quarterly")).toBe(1000); // 3000 / 3
    });

    test("converts yearly expenses to monthly equivalent", () => {
      expect(convertExpenseToMonthly(12000, "yearly")).toBe(1000); // 12000 / 12
    });

    test("keeps one-time expenses unchanged", () => {
      expect(convertExpenseToMonthly(500, "one-time")).toBe(500);
    });
  });

  describe("convertExpenseToTimePeriod", () => {
    test("converts weekly expenses to different time periods", () => {
      expect(convertExpenseToTimePeriod(100, "weekly", "monthly")).toBeCloseTo(
        433,
      ); // 100 * 4.33
      expect(convertExpenseToTimePeriod(100, "weekly", "yearly")).toBeCloseTo(
        5196,
      ); // 433 * 12
      expect(
        convertExpenseToTimePeriod(100, "weekly", "quarterly"),
      ).toBeCloseTo(1299); // 433 * 3
    });

    test("converts monthly expenses to different time periods", () => {
      expect(convertExpenseToTimePeriod(1000, "monthly", "weekly")).toBeCloseTo(
        231,
      ); // 1000 / 4.33
      expect(convertExpenseToTimePeriod(1000, "monthly", "yearly")).toBe(12000); // 1000 * 12
      expect(convertExpenseToTimePeriod(1000, "monthly", "quarterly")).toBe(
        3000,
      ); // 1000 * 3
    });

    test("converts yearly expenses to different time periods", () => {
      expect(convertExpenseToTimePeriod(12000, "yearly", "monthly")).toBe(1000); // 12000 / 12
      expect(convertExpenseToTimePeriod(12000, "yearly", "weekly")).toBeCloseTo(
        231,
      ); // 1000 / 4.33
      expect(convertExpenseToTimePeriod(12000, "yearly", "quarterly")).toBe(
        3000,
      ); // 1000 * 3
    });

    test("keeps same period unchanged", () => {
      expect(convertExpenseToTimePeriod(1000, "monthly", "monthly")).toBe(1000);
      expect(convertExpenseToTimePeriod(100, "weekly", "weekly")).toBeCloseTo(
        100,
      );
    });
  });
  test("calculates income ratios correctly", () => {
    const ratios = calculateIncomeRatios(testMembers, testIncome);

    // John: 5000 / 8000 = 0.625
    // Jane: 3000 / 8000 = 0.375
    expect(ratios["1"]).toBeCloseTo(0.625);
    expect(ratios["2"]).toBeCloseTo(0.375);
  });

  test("calculates equal split correctly", () => {
    const totalSharedExpenses = 1350; // 1200 (rent) + 150 (gas) - only housing and utilities are shared
    const splits = calculateSharedExpenseSplit(
      testMembers,
      totalSharedExpenses,
      "equal",
      testIncome,
    );

    // Each member should pay 675 (1350 / 2)
    expect(splits["1"]).toBe(675);
    expect(splits["2"]).toBe(675);
  });

  test("calculates income ratio split correctly", () => {
    const totalSharedExpenses = 1350; // 1200 (rent) + 150 (gas) - only housing and utilities are shared
    const splits = calculateSharedExpenseSplit(
      testMembers,
      totalSharedExpenses,
      "income_ratio",
      testIncome,
    );

    // John: 1350 * 0.625 = 843.75
    // Jane: 1350 * 0.375 = 506.25
    expect(splits["1"]).toBeCloseTo(843.75);
    expect(splits["2"]).toBeCloseTo(506.25);
  });

  test("calculates member financial summaries correctly", () => {
    const summaries = calculateMemberFinancialSummaries(
      testMembers,
      testIncome,
      testExpenses,
      "equal",
    );

    expect(summaries).toHaveLength(2);

    // John's summary
    // Personal expenses: 0 (no non-shared expenses)
    // Shared expenses: (1200 + 150) / 2 = 675 (rent + gas split equally)
    const johnSummary = summaries.find((s) => s.memberId === "1");

    expect(johnSummary?.totalIncome).toBe(5000);
    expect(johnSummary?.personalExpenses).toBe(0); // No personal expenses
    expect(johnSummary?.sharedExpenses).toBe(675); // Half of shared expenses (1200 + 150) / 2
    expect(johnSummary?.totalExpenses).toBe(675);
    expect(johnSummary?.remainingMoney).toBe(4325);

    // Jane's summary
    // Personal expenses: 350 (grocery shopping - not shared)
    // Shared expenses: (1200 + 150) / 2 = 675 (rent + gas split equally)
    const janeSummary = summaries.find((s) => s.memberId === "2");

    expect(janeSummary?.totalIncome).toBe(3000);
    expect(janeSummary?.personalExpenses).toBe(350); // Grocery shopping
    expect(janeSummary?.sharedExpenses).toBe(675); // Half of shared expenses
    expect(janeSummary?.totalExpenses).toBe(1025);
    expect(janeSummary?.remainingMoney).toBe(1975);
  });

  test("calculates member financial summaries with income sharing enabled", () => {
    const incomeSharing: IncomeSharingConfig = {
      isEnabled: true,
      createdAt: new Date(),
    };

    const summaries = calculateMemberFinancialSummaries(
      testMembers,
      testIncome,
      testExpenses,
      "equal",
      incomeSharing,
    );

    expect(summaries).toHaveLength(2);

    // With income sharing, both members should get equal share of total income
    // Total income: 5000 + 3000 = 8000
    // Each member gets: 8000 / 2 = 4000

    // John's summary with income sharing
    const johnSummary = summaries.find((s) => s.memberId === "1");

    expect(johnSummary?.totalIncome).toBe(4000); // Equal share of total income
    expect(johnSummary?.personalExpenses).toBe(0); // No personal expenses
    expect(johnSummary?.sharedExpenses).toBe(675); // Half of shared expenses
    expect(johnSummary?.totalExpenses).toBe(675);
    expect(johnSummary?.remainingMoney).toBe(3325); // 4000 - 675

    // Jane's summary with income sharing
    const janeSummary = summaries.find((s) => s.memberId === "2");

    expect(janeSummary?.totalIncome).toBe(4000); // Equal share of total income
    expect(janeSummary?.personalExpenses).toBe(350); // Grocery shopping
    expect(janeSummary?.sharedExpenses).toBe(675); // Half of shared expenses
    expect(janeSummary?.totalExpenses).toBe(1025);
    expect(janeSummary?.remainingMoney).toBe(2975); // 4000 - 1025
  });
});
