import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { Chip } from "@heroui/chip";
import { Select, SelectItem } from "@heroui/select";
import {
  TrendingDownIcon,
  TrendingUpIcon,
  UserIcon,
  UsersIcon,
  DollarSignIcon,
  PiggyBankIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  BarChart3Icon,
} from "lucide-react";
import { useState } from "react";

import DefaultLayout from "@/layouts/default";
import { useBudget } from "@/contexts/BudgetContext";
import {
  calculateMemberFinancialSummaries,
  convertToTimePeriod,
  convertExpenseToTimePeriod,
  convertSavingsToTimePeriod,
} from "@/utils/financialCalculations";
import { MemberFinancialSummary } from "@/types";

interface MemberFinancialCardProps {
  summary: MemberFinancialSummary;
  RemainingIcon: any;
  remainingColor: "success" | "danger" | "default";
  isSingleMember: boolean;
  billSplittingMethod: "equal" | "income_ratio";
}

function MemberFinancialCard({
  summary,
  RemainingIcon,
  remainingColor,
  isSingleMember,
  billSplittingMethod,
}: MemberFinancialCardProps) {
  const [showExpenseBreakdown, setShowExpenseBreakdown] = useState(false);
  const [showSavingsBreakdown, setShowSavingsBreakdown] = useState(false);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardBody className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <UserIcon className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-semibold">{summary.memberName}</h4>
              <Chip color={remainingColor} size="sm" variant="flat">
                {summary.remainingMoney >= 0 ? "Positive" : "Negative"}
              </Chip>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`p-2 rounded-lg ${summary.remainingMoney >= 0 ? "bg-success-100" : "bg-danger-100"}`}
            >
              <RemainingIcon
                className={`w-5 h-5 ${summary.remainingMoney >= 0 ? "text-success-600" : "text-danger-600"}`}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-default-500">Income:</span>
            <span className="font-medium text-green-600">
              £
              {summary.totalIncome.toLocaleString("en-GB", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          {/* Expenses Section */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-sm text-default-500">Total Expenses:</span>
              <div className="flex items-center gap-2">
                <span className="font-medium text-red-600">
                  £
                  {summary.totalExpenses.toLocaleString("en-GB", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                {!isSingleMember && (
                  <Button
                    isIconOnly
                    className="min-w-0 w-6 h-6"
                    size="sm"
                    variant="light"
                    onClick={() =>
                      setShowExpenseBreakdown(!showExpenseBreakdown)
                    }
                  >
                    {showExpenseBreakdown ? (
                      <ChevronDownIcon className="w-3 h-3" />
                    ) : (
                      <ChevronRightIcon className="w-3 h-3" />
                    )}
                  </Button>
                )}
              </div>
            </div>
            {!isSingleMember && showExpenseBreakdown && (
              <>
                <div className="flex justify-between ml-4">
                  <span className="text-xs text-default-400">Personal:</span>
                  <span className="text-xs text-default-500">
                    £
                    {summary.personalExpenses.toLocaleString("en-GB", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between ml-4">
                  <span className="text-xs text-default-400">Shared:</span>
                  <span className="text-xs text-default-500">
                    £
                    {summary.sharedExpenses.toLocaleString("en-GB", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Savings Section */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-sm text-default-500">Total Savings:</span>
              <div className="flex items-center gap-2">
                <span className="font-medium text-yellow-600">
                  £
                  {summary.totalSavings.toLocaleString("en-GB", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <Button
                  isIconOnly
                  className="min-w-0 w-6 h-6"
                  size="sm"
                  variant="light"
                  onClick={() => setShowSavingsBreakdown(!showSavingsBreakdown)}
                >
                  {showSavingsBreakdown ? (
                    <ChevronDownIcon className="w-3 h-3" />
                  ) : (
                    <ChevronRightIcon className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>
            {showSavingsBreakdown && (
              <>
                <div className="flex justify-between ml-4">
                  <span className="text-xs text-default-400">Personal:</span>
                  <span className="text-xs text-default-500">
                    £
                    {summary.personalSavings.toLocaleString("en-GB", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between ml-4">
                  <span className="text-xs text-default-400">Shared:</span>
                  <span className="text-xs text-default-500">
                    £
                    {summary.jointSavings.toLocaleString("en-GB", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="border-t pt-2">
            <div className="flex justify-between">
              <span className="font-semibold">Remaining:</span>
              <span
                className={`font-bold text-lg ${summary.remainingMoney >= 0 ? "text-success-600" : "text-danger-600"}`}
              >
                £
                {summary.remainingMoney.toLocaleString("en-GB", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
            {billSplittingMethod === "income_ratio" && (
              <div className="mt-3 pt-3 border-t text-xs text-default-400">
                <div>
                  Income Ratio: {(summary.incomeRatio * 100).toFixed(1)}%
                </div>
              </div>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function EmptyDashboardState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-8">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mb-6">
          <BarChart3Icon className="w-12 h-12 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Welcome to Your Budget Dashboard
        </h2>
        <p className="text-default-500 max-w-md mx-auto mb-8">
          Get started by adding household members and tracking your income,
          expenses, and savings. Your financial overview will appear here once
          you&apos;ve set up your household.
        </p>
      </div>

      <div className="space-y-4 w-full max-w-sm">
        <Button
          as={Link}
          className="w-full flex items-center gap-3"
          color="primary"
          href="/household"
          size="lg"
        >
          <UsersIcon className="w-5 h-5" />
          Set Up Household
        </Button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { state } = useBudget();
  const [viewPeriod, setViewPeriod] = useState<
    "weekly" | "bi-weekly" | "monthly" | "quarterly" | "yearly"
  >("monthly");

  const viewPeriodOptions = [
    { key: "weekly", label: "Weekly" },
    { key: "bi-weekly", label: "Bi-weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "quarterly", label: "Quarterly" },
    { key: "yearly", label: "Yearly" },
  ];

  // Calculate financial summaries for each member
  const baseSummaries = calculateMemberFinancialSummaries(
    state.members,
    state.income,
    state.expenses,
    state.savings,
    state.billSplittingMethod,
    state.incomeSharing,
    state.savingsSplitting,
  );

  // Convert summaries to the selected view period
  const summaries = baseSummaries.map((summary) => ({
    ...summary,
    totalIncome: convertToTimePeriod(
      summary.totalIncome,
      "monthly",
      viewPeriod,
    ),
    totalExpenses: convertExpenseToTimePeriod(
      summary.totalExpenses,
      "monthly",
      viewPeriod,
    ),
    personalExpenses: convertExpenseToTimePeriod(
      summary.personalExpenses,
      "monthly",
      viewPeriod,
    ),
    sharedExpenses: convertExpenseToTimePeriod(
      summary.sharedExpenses,
      "monthly",
      viewPeriod,
    ),
    totalSavings: convertSavingsToTimePeriod(
      summary.totalSavings,
      "monthly",
      viewPeriod,
    ),
    personalSavings: convertSavingsToTimePeriod(
      summary.personalSavings,
      "monthly",
      viewPeriod,
    ),
    jointSavings: convertSavingsToTimePeriod(
      summary.jointSavings,
      "monthly",
      viewPeriod,
    ),
    remainingMoney: convertToTimePeriod(
      summary.remainingMoney,
      "monthly",
      viewPeriod,
    ),
  }));

  const getRemainingColor = (
    amount: number,
  ): "success" | "danger" | "default" => {
    if (amount > 0) return "success";
    if (amount < 0) return "danger";

    return "default";
  };

  const getRemainingIcon = (amount: number) => {
    if (amount > 0) return TrendingUpIcon;
    if (amount < 0) return TrendingDownIcon;

    return DollarSignIcon;
  };

  return (
    <DefaultLayout>
      {state.members.length > 0 ? (
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex justify-between items-start mb-8">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Dashboard
              </h1>
              <p className="text-default-500">
                Overview of your household finances
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <Select
                className="w-40"
                label="View Period"
                placeholder="Select period"
                selectedKeys={[viewPeriod]}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setViewPeriod(e.target.value as typeof viewPeriod)
                }
              >
                {viewPeriodOptions.map((option) => (
                  <SelectItem key={option.key}>{option.label}</SelectItem>
                ))}
              </Select>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              as={Link}
              className="flex items-center gap-2"
              color="secondary"
              href="/household"
              size="sm"
              variant="flat"
            >
              <UsersIcon className="w-4 h-4" />
              Manage Household
            </Button>
            <Button
              as={Link}
              className="flex items-center gap-2"
              color="success"
              href="/income?add=true"
              size="sm"
              variant="flat"
            >
              <TrendingUpIcon className="w-4 h-4" />
              Add Income
            </Button>
            <Button
              as={Link}
              className="flex items-center gap-2"
              color="danger"
              href="/expenses?add=true"
              size="sm"
              variant="flat"
            >
              <TrendingDownIcon className="w-4 h-4" />
              Add Expense
            </Button>
            <Button
              as={Link}
              className="flex items-center gap-2"
              color="warning"
              href="/savings?add=true"
              size="sm"
              variant="flat"
            >
              <PiggyBankIcon className="w-4 h-4" />
              Add Savings
            </Button>
          </div>

          {/* Member Financial Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summaries.map((summary) => {
              const RemainingIcon = getRemainingIcon(summary.remainingMoney);
              const remainingColor = getRemainingColor(summary.remainingMoney);
              const isSingleMember = state.members.length === 1;

              return (
                <MemberFinancialCard
                  key={summary.memberId}
                  RemainingIcon={RemainingIcon}
                  billSplittingMethod={state.billSplittingMethod}
                  isSingleMember={isSingleMember}
                  remainingColor={remainingColor}
                  summary={summary}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyDashboardState />
      )}
    </DefaultLayout>
  );
}
