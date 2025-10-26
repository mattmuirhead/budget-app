import {
  HouseholdMember,
  Income,
  Expense,
  Savings,
  MemberFinancialSummary,
  BillSplittingConfig,
  IncomeSharingConfig,
  SavingsSplittingConfig,
} from "@/types";

/**
 * Convert income amount to monthly equivalent based on frequency
 */
export function convertToMonthlyIncome(
  amount: number,
  frequency: Income["frequency"],
): number {
  switch (frequency) {
    case "weekly":
      return amount * 4.33; // Average weeks per month
    case "bi-weekly":
      return amount * 2.17; // Average bi-weekly periods per month
    case "monthly":
      return amount;
    case "quarterly":
      return amount / 3;
    case "yearly":
      return amount / 12;
    case "one-time":
      return 0; // One-time income doesn't contribute to monthly budget
    default:
      return amount;
  }
}

/**
 * Convert income amount to a specific time period equivalent
 */
export function convertToTimePeriod(
  amount: number,
  fromFrequency: Income["frequency"],
  toTimePeriod: "weekly" | "bi-weekly" | "monthly" | "quarterly" | "yearly",
): number {
  // First convert to monthly, then to target period
  const monthlyAmount = convertToMonthlyIncome(amount, fromFrequency);

  switch (toTimePeriod) {
    case "weekly":
      return monthlyAmount / 4.33;
    case "bi-weekly":
      return monthlyAmount / 2.17;
    case "monthly":
      return monthlyAmount;
    case "quarterly":
      return monthlyAmount * 3;
    case "yearly":
      return monthlyAmount * 12;
    default:
      return monthlyAmount;
  }
}

/**
 * Convert expense amount to monthly equivalent based on frequency
 */
export function convertExpenseToMonthly(
  amount: number,
  frequency: Expense["frequency"],
): number {
  switch (frequency) {
    case "weekly":
      return amount * 4.33; // Average weeks per month
    case "bi-weekly":
      return amount * 2.17; // Average bi-weekly periods per month
    case "monthly":
      return amount;
    case "quarterly":
      return amount / 3;
    case "yearly":
      return amount / 12;
    case "one-time":
      return amount; // One-time expenses are counted as-is for monthly budget
    default:
      return amount;
  }
}

/**
 * Convert expense amount to a specific time period equivalent
 */
export function convertExpenseToTimePeriod(
  amount: number,
  fromFrequency: Expense["frequency"],
  toTimePeriod: "weekly" | "bi-weekly" | "monthly" | "quarterly" | "yearly",
): number {
  // First convert to monthly, then to target period
  const monthlyAmount = convertExpenseToMonthly(amount, fromFrequency);

  switch (toTimePeriod) {
    case "weekly":
      return monthlyAmount / 4.33;
    case "bi-weekly":
      return monthlyAmount / 2.17;
    case "monthly":
      return monthlyAmount;
    case "quarterly":
      return monthlyAmount * 3;
    case "yearly":
      return monthlyAmount * 12;
    default:
      return monthlyAmount;
  }
}

/**
 * Convert savings amount to monthly equivalent based on frequency
 */
export function convertSavingsToMonthly(
  amount: number,
  frequency: Savings["frequency"],
): number {
  switch (frequency) {
    case "weekly":
      return amount * 4.33; // Average weeks per month
    case "bi-weekly":
      return amount * 2.17; // Average bi-weekly periods per month
    case "monthly":
      return amount;
    case "quarterly":
      return amount / 3;
    case "yearly":
      return amount / 12;
    case "one-time":
      return amount; // One-time savings are counted as-is for monthly budget
    default:
      return amount;
  }
}

/**
 * Convert savings amount to a specific time period equivalent
 */
export function convertSavingsToTimePeriod(
  amount: number,
  fromFrequency: Savings["frequency"],
  toTimePeriod: "weekly" | "bi-weekly" | "monthly" | "quarterly" | "yearly",
): number {
  // First convert to monthly, then to target period
  const monthlyAmount = convertSavingsToMonthly(amount, fromFrequency);

  switch (toTimePeriod) {
    case "weekly":
      return monthlyAmount / 4.33;
    case "bi-weekly":
      return monthlyAmount / 2.17;
    case "monthly":
      return monthlyAmount;
    case "quarterly":
      return monthlyAmount * 3;
    case "yearly":
      return monthlyAmount * 12;
    default:
      return monthlyAmount;
  }
}

/**
 * Calculate total income for a specific member
 */
export function calculateMemberIncome(
  memberId: string,
  incomeData: Income[],
): number {
  return incomeData
    .filter((income) => income.memberId === memberId)
    .reduce(
      (sum, income) =>
        sum + convertToMonthlyIncome(income.amount, income.frequency),
      0,
    );
}

/**
 * Calculate shared income for a specific member when income sharing is enabled
 * Each member gets an equal share of the total household income
 */
export function calculateSharedMemberIncome(
  memberId: string,
  members: HouseholdMember[],
  incomeData: Income[],
): number {
  const totalHouseholdIncome = incomeData.reduce(
    (sum, income) =>
      sum + convertToMonthlyIncome(income.amount, income.frequency),
    0,
  );

  return totalHouseholdIncome / members.length;
}

/**
 * Calculate total expenses for a specific member
 */
export function calculateMemberExpenses(
  memberId: string,
  expenseData: Expense[],
): number {
  return expenseData
    .filter((expense) => expense.memberId === memberId)
    .reduce(
      (sum, expense) =>
        sum + convertExpenseToMonthly(expense.amount, expense.frequency),
      0,
    );
}

/**
 * Calculate total savings for a specific member
 */
export function calculateMemberSavings(
  memberId: string,
  savingsData: Savings[],
): number {
  return savingsData
    .filter((savings) => savings.memberId === memberId)
    .reduce(
      (sum, savings) =>
        sum + convertSavingsToMonthly(savings.amount, savings.frequency),
      0,
    );
}

/**
 * Calculate personal savings for a specific member (personal-type savings)
 */
export function calculateMemberPersonalSavings(
  memberId: string,
  savingsData: Savings[],
): number {
  return savingsData
    .filter(
      (savings) =>
        savings.memberId === memberId && savings.savingsType === "personal",
    )
    .reduce(
      (sum, savings) =>
        sum + convertSavingsToMonthly(savings.amount, savings.frequency),
      0,
    );
}

/**
 * Calculate joint savings for a specific member (joint-type savings)
 */
export function calculateMemberJointSavings(
  memberId: string,
  savingsData: Savings[],
): number {
  return savingsData
    .filter(
      (savings) =>
        savings.memberId === memberId && savings.savingsType === "joint",
    )
    .reduce(
      (sum, savings) =>
        sum + convertSavingsToMonthly(savings.amount, savings.frequency),
      0,
    );
}

/**
 * Calculate income ratio for each member
 */
export function calculateIncomeRatios(
  members: HouseholdMember[],
  incomeData: Income[],
): Record<string, number> {
  const totalIncome = incomeData.reduce(
    (sum, income) =>
      sum + convertToMonthlyIncome(income.amount, income.frequency),
    0,
  );
  const ratios: Record<string, number> = {};

  members.forEach((member) => {
    const memberIncome = calculateMemberIncome(member.id, incomeData);

    ratios[member.id] = totalIncome > 0 ? memberIncome / totalIncome : 0;
  });

  return ratios;
}

/**
 * Calculate joint savings that should be split
 * These are savings marked as 'joint' type
 */
export function calculateJointSavings(savingsData: Savings[]): number {
  return savingsData
    .filter((savings) => savings.savingsType === "joint")
    .reduce(
      (sum, savings) =>
        sum + convertSavingsToMonthly(savings.amount, savings.frequency),
      0,
    );
}

/**
 * Calculate how much each member should contribute to joint savings based on splitting method
 */
export function calculateJointSavingsSplit(
  members: HouseholdMember[],
  totalJointSavings: number,
  splittingMethod: "equal" | "income_ratio",
  incomeData: Income[],
): Record<string, number> {
  const splits: Record<string, number> = {};

  if (splittingMethod === "equal") {
    const equalAmount = totalJointSavings / members.length;

    members.forEach((member) => {
      splits[member.id] = equalAmount;
    });
  } else if (splittingMethod === "income_ratio") {
    const incomeRatios = calculateIncomeRatios(members, incomeData);

    members.forEach((member) => {
      splits[member.id] = totalJointSavings * incomeRatios[member.id];
    });
  }

  return splits;
}

/**
 * Calculate shared expenses that should be split
 * These are expenses marked as 'household' type
 */
export function calculateSharedExpenses(expenseData: Expense[]): number {
  return expenseData
    .filter((expense) => expense.expenseType === "household")
    .reduce(
      (sum, expense) =>
        sum + convertExpenseToMonthly(expense.amount, expense.frequency),
      0,
    );
}

/**
 * Calculate personal expenses (not shared)
 * These are expenses marked as 'member' type
 */
export function calculatePersonalExpenses(expenseData: Expense[]): number {
  return expenseData
    .filter((expense) => expense.expenseType === "member")
    .reduce(
      (sum, expense) =>
        sum + convertExpenseToMonthly(expense.amount, expense.frequency),
      0,
    );
}

/**
 * Calculate how much each member should pay for shared expenses based on splitting method
 */
export function calculateSharedExpenseSplit(
  members: HouseholdMember[],
  totalSharedExpenses: number,
  splittingMethod: "equal" | "income_ratio",
  incomeData: Income[],
): Record<string, number> {
  const splits: Record<string, number> = {};

  if (splittingMethod === "equal") {
    const equalAmount = totalSharedExpenses / members.length;

    members.forEach((member) => {
      splits[member.id] = equalAmount;
    });
  } else if (splittingMethod === "income_ratio") {
    const incomeRatios = calculateIncomeRatios(members, incomeData);

    members.forEach((member) => {
      splits[member.id] = totalSharedExpenses * incomeRatios[member.id];
    });
  }

  return splits;
}

/**
 * Calculate financial summary for all members
 */
export function calculateMemberFinancialSummaries(
  members: HouseholdMember[],
  incomeData: Income[],
  expenseData: Expense[],
  savingsData: Savings[],
  splittingMethod: "equal" | "income_ratio" = "equal",
  incomeSharing: IncomeSharingConfig = {
    isEnabled: false,
    createdAt: new Date(),
  },
  savingsSplitting: SavingsSplittingConfig = {
    method: "equal",
    createdAt: new Date(),
  },
): MemberFinancialSummary[] {
  const totalSharedExpenses = calculateSharedExpenses(expenseData);
  const sharedExpenseSplits = calculateSharedExpenseSplit(
    members,
    totalSharedExpenses,
    splittingMethod,
    incomeData,
  );
  const incomeRatios = calculateIncomeRatios(members, incomeData);

  // Calculate joint savings splitting (always enabled)
  const totalJointSavings = calculateJointSavings(savingsData);
  const jointSavingsSplits = calculateJointSavingsSplit(
    members,
    totalJointSavings,
    savingsSplitting.method,
    incomeData,
  );

  return members.map((member) => {
    // Use shared income if income sharing is enabled, otherwise use individual income
    const totalIncome = incomeSharing.isEnabled
      ? calculateSharedMemberIncome(member.id, members, incomeData)
      : calculateMemberIncome(member.id, incomeData);

    // Calculate personal expenses for this member (member-type expenses they paid)
    const memberPersonalExpenses = expenseData
      .filter((expense) => expense.memberId === member.id)
      .filter((expense) => expense.expenseType === "member")
      .reduce(
        (sum, expense) =>
          sum + convertExpenseToMonthly(expense.amount, expense.frequency),
        0,
      );

    // Calculate personal savings for this member (personal-type savings they contribute)
    const personalSavings = calculateMemberPersonalSavings(
      member.id,
      savingsData,
    );

    // Calculate joint savings contribution for this member (always split)
    const jointSavingsContribution = jointSavingsSplits[member.id] || 0;

    // Total savings is personal + joint contribution
    const totalSavings = personalSavings + jointSavingsContribution;

    const sharedExpenses = sharedExpenseSplits[member.id] || 0;
    const totalExpenses = memberPersonalExpenses + sharedExpenses;
    const remainingMoney = totalIncome - totalExpenses - totalSavings;

    return {
      memberId: member.id,
      memberName: member.name,
      totalIncome,
      totalExpenses,
      sharedExpenses,
      personalExpenses: memberPersonalExpenses,
      totalSavings,
      personalSavings,
      jointSavings: jointSavingsContribution,
      remainingMoney,
      incomeRatio: incomeRatios[member.id],
    };
  });
}

/**
 * Get the default bill splitting configuration
 */
export function getDefaultBillSplittingConfig(): BillSplittingConfig {
  return {
    id: "default",
    name: "Equal Split (50/50)",
    type: "equal",
    isDefault: true,
    createdAt: new Date(),
  };
}

/**
 * Get available bill splitting configurations
 */
export function getBillSplittingConfigs(): BillSplittingConfig[] {
  return [
    {
      id: "equal",
      name: "Equal Split (50/50)",
      type: "equal",
      isDefault: true,
      createdAt: new Date(),
    },
    {
      id: "income_ratio",
      name: "Split by Income Ratio",
      type: "income_ratio",
      isDefault: false,
      createdAt: new Date(),
    },
  ];
}
