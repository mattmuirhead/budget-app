import { useState, useEffect } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { Chip } from "@heroui/chip";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  DollarSignIcon,
  CalendarIcon,
  UserIcon,
  TrendingDownIcon,
} from "lucide-react";

import DefaultLayout from "@/layouts/default";
import { Expense } from "@/types";
import { useBudget } from "@/contexts/BudgetContext";
import { expenseCategoryOptions, frequencyOptions } from "@/data/options";
import { convertExpenseToTimePeriod } from "@/utils/financialCalculations";
import MemberBreakdown from "@/components/member-breakdown";
import ConfirmationModal from "@/components/confirmation-modal";

function EmptyExpensesState({ onAddExpense }: { onAddExpense: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-8">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mb-6">
          <TrendingDownIcon className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Start Tracking Your Expenses
        </h2>
        <p className="text-default-500 max-w-md mx-auto mb-8">
          Track your household expenses to understand where your money goes.
          Monitor both personal and shared expenses to stay on budget.
        </p>
      </div>

      <div className="space-y-4 w-full max-w-sm">
        <Button
          className="w-full flex items-center gap-3"
          color="primary"
          size="lg"
          onPress={onAddExpense}
        >
          <PlusIcon className="w-5 h-5" />
          Add First Expense
        </Button>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  const { state, addExpense, updateExpense, deleteExpense } = useBudget();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    description: "",
    category: "housing" as Expense["category"],
    expenseType: "member" as Expense["expenseType"],
    frequency: "monthly" as Expense["frequency"],
  });
  const [viewPeriod, setViewPeriod] = useState<
    "weekly" | "bi-weekly" | "monthly" | "quarterly" | "yearly"
  >("monthly");
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onOpenChange: onDeleteOpenChange,
  } = useDisclosure();

  const viewPeriodOptions = [
    { key: "weekly", label: "Weekly" },
    { key: "bi-weekly", label: "Bi-weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "quarterly", label: "Quarterly" },
    { key: "yearly", label: "Yearly" },
  ];

  // Check if we should auto-open the form (from dashboard)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get("add") === "true") {
      handleAddExpense();
      // Clean up the URL parameter
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleAddExpense = () => {
    setEditingExpense(null);
    setFormData({
      memberId: "",
      amount: "",
      description: "",
      category: "housing",
      expenseType: "member",
      frequency: "monthly",
    });
    onOpen();
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      memberId: expense.memberId,
      amount: expense.amount.toString(),
      description: expense.description,
      category: expense.category,
      expenseType: expense.expenseType,
      frequency: expense.frequency,
    });
    onOpen();
  };

  const handleSaveExpense = () => {
    if (editingExpense) {
      // Update existing expense
      updateExpense({
        ...editingExpense,
        ...formData,
        memberId:
          formData.expenseType === "household"
            ? "household"
            : formData.memberId,
        amount: parseFloat(formData.amount),
        date: editingExpense.date,
      });
    } else {
      // Add new expense
      addExpense({
        memberId:
          formData.expenseType === "household"
            ? "household"
            : formData.memberId,
        amount: parseFloat(formData.amount),
        description: formData.description,
        category: formData.category,
        expenseType: formData.expenseType,
        frequency: formData.frequency,
        date: new Date(),
      });
    }
    onOpenChange();
  };

  const handleDeleteExpense = (expenseId: string) => {
    const expense = state.expenses.find((e) => e.id === expenseId);

    if (expense) {
      setExpenseToDelete(expense);
      onDeleteOpen();
    }
  };

  const confirmDeleteExpense = () => {
    if (expenseToDelete) {
      deleteExpense(expenseToDelete.id);
      setExpenseToDelete(null);
    }
  };

  const getMemberName = (
    memberId: string,
    expenseType: Expense["expenseType"],
  ) => {
    if (expenseType === "household" || memberId === "household") {
      return "Household";
    }
    const member = state.members.find((m) => m.id === memberId);

    return member?.name || "Unknown";
  };

  const getCategoryColor = (
    category: Expense["category"],
  ): "success" | "danger" | "default" | "primary" | "secondary" | "warning" => {
    switch (category) {
      case "housing":
        return "danger";
      case "food":
        return "danger";
      case "transportation":
        return "danger";
      case "utilities":
        return "danger";
      case "healthcare":
        return "danger";
      case "entertainment":
        return "danger";
      case "shopping":
        return "danger";
      case "education":
        return "danger";
      default:
        return "danger";
    }
  };

  const totalExpenses = state.expenses.reduce((sum, expense) => {
    const convertedAmount = convertExpenseToTimePeriod(
      expense.amount,
      expense.frequency,
      viewPeriod,
    );

    return sum + convertedAmount;
  }, 0);

  // Calculate member breakdown (only personal expenses)
  const memberBreakdown = state.members
    .map((member) => {
      const memberExpenses = state.expenses.filter(
        (expense) =>
          expense.memberId === member.id && expense.expenseType === "member",
      );
      const totalAmount = memberExpenses.reduce((sum, expense) => {
        const convertedAmount = convertExpenseToTimePeriod(
          expense.amount,
          expense.frequency,
          viewPeriod,
        );

        return sum + convertedAmount;
      }, 0);

      return {
        memberId: member.id,
        totalAmount,
        count: memberExpenses.length,
      };
    })
    .filter((member) => member.count > 0);

  // Add household expenses breakdown
  const householdExpenses = state.expenses.filter(
    (expense) => expense.expenseType === "household",
  );

  if (householdExpenses.length > 0) {
    const householdTotal = householdExpenses.reduce((sum, expense) => {
      const convertedAmount = convertExpenseToTimePeriod(
        expense.amount,
        expense.frequency,
        viewPeriod,
      );

      return sum + convertedAmount;
    }, 0);

    memberBreakdown.push({
      memberId: "household",
      totalAmount: householdTotal,
      count: householdExpenses.length,
    });
  }

  return (
    <DefaultLayout>
      {state.expenses.length > 0 ? (
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Expense Tracking
              </h1>
              <p className="text-default-500">
                Track and manage your household expenses
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-shrink-0">
              <Select
                className="w-full sm:w-40"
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
              <Button
                className="whitespace-nowrap w-full sm:w-auto"
                color="primary"
                startContent={<PlusIcon className="w-4 h-4" />}
                onPress={handleAddExpense}
              >
                Add Expense
              </Button>
            </div>
          </div>

          {/* Summary and Member Breakdown */}
          <MemberBreakdown
            memberData={memberBreakdown}
            members={state.members}
            title="Expense Overview"
            totalAmount={totalExpenses}
            totalCount={state.expenses.length}
            type="expense"
            viewPeriod={viewPeriod}
          />

          {/* Expense Entries */}
          <div className="space-y-4">
            {state.expenses.map((expense) => (
              <Card
                key={expense.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardBody className="p-4">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="p-2 bg-red-100 rounded-lg flex-shrink-0">
                        <DollarSignIcon className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">
                          {expense.description}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <Chip
                            color={getCategoryColor(expense.category)}
                            size="sm"
                            variant="flat"
                          >
                            {expense.category}
                          </Chip>
                          <Chip
                            color={
                              expense.expenseType === "household"
                                ? "success"
                                : "default"
                            }
                            size="sm"
                            variant="flat"
                          >
                            {expense.expenseType === "household"
                              ? "Household"
                              : "Personal"}
                          </Chip>
                          <Chip size="sm" variant="flat">
                            {expense.frequency}
                          </Chip>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xl font-bold text-red-600">
                        £
                        {convertExpenseToTimePeriod(
                          expense.amount,
                          expense.frequency,
                          viewPeriod,
                        ).toLocaleString("en-GB", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      {expense.frequency !== viewPeriod && (
                        <p className="text-sm text-default-500">
                          £
                          {expense.amount.toLocaleString("en-GB", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          {expense.frequency}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-default-500">
                      <div className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        <span>
                          {getMemberName(expense.memberId, expense.expenseType)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{expense.date.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        onPress={() => handleEditExpense(expense)}
                      >
                        <EditIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        isIconOnly
                        color="danger"
                        size="sm"
                        variant="light"
                        onPress={() => handleDeleteExpense(expense.id)}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <EmptyExpensesState onAddExpense={handleAddExpense} />
      )}

      {/* Add Expense Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose: () => void) => (
            <>
              <ModalHeader>
                {editingExpense ? "Edit Expense" : "Add New Expense"}
              </ModalHeader>
              <ModalBody>
                <Select
                  isRequired
                  label="Expense Type"
                  placeholder="Select expense type"
                  selectedKeys={[formData.expenseType]}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    const newExpenseType = e.target
                      .value as Expense["expenseType"];

                    setFormData({
                      ...formData,
                      expenseType: newExpenseType,
                      // Clear memberId when switching to household expense
                      memberId:
                        newExpenseType === "household" ? "" : formData.memberId,
                    });
                  }}
                >
                  <SelectItem key="member">Member Expense</SelectItem>
                  <SelectItem key="household">Household Expense</SelectItem>
                </Select>
                {formData.expenseType === "member" && (
                  <Select
                    isRequired
                    label="Household Member"
                    placeholder="Select member"
                    selectedKeys={formData.memberId ? [formData.memberId] : []}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setFormData({ ...formData, memberId: e.target.value })
                    }
                  >
                    {state.members.map((member) => (
                      <SelectItem key={member.id}>{member.name}</SelectItem>
                    ))}
                  </Select>
                )}
                <Input
                  isRequired
                  label="Amount"
                  placeholder="0.00"
                  startContent="£"
                  type="number"
                  value={formData.amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                />
                <Input
                  isRequired
                  label="Description"
                  placeholder="Enter expense description"
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
                <Select
                  label="Category"
                  placeholder="Select category"
                  selectedKeys={[formData.category]}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as Expense["category"],
                    })
                  }
                >
                  {expenseCategoryOptions.map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                  ))}
                </Select>
                <Select
                  label="Frequency"
                  placeholder="Select frequency"
                  selectedKeys={[formData.frequency]}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setFormData({
                      ...formData,
                      frequency: e.target.value as Expense["frequency"],
                    })
                  }
                >
                  {frequencyOptions.map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                  ))}
                </Select>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onPress={handleSaveExpense}>
                  {editingExpense ? "Update" : "Add"} Expense
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        cancelText="Cancel"
        confirmText="Delete Expense"
        isOpen={isDeleteOpen}
        message={`Are you sure you want to delete the expense "${expenseToDelete?.description}"? This action cannot be undone.`}
        title="Delete Expense"
        variant="danger"
        onConfirm={confirmDeleteExpense}
        onOpenChange={onDeleteOpenChange}
      />
    </DefaultLayout>
  );
}
