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
  TrendingUpIcon,
} from "lucide-react";

import DefaultLayout from "@/layouts/default";
import { Income } from "@/types";
import { useBudget } from "@/contexts/BudgetContext";
import { incomeCategoryOptions, frequencyOptions } from "@/data/options";
import { convertToTimePeriod } from "@/utils/financialCalculations";
import MemberBreakdown from "@/components/member-breakdown";
import ConfirmationModal from "@/components/confirmation-modal";

function EmptyIncomeState({ onAddIncome }: { onAddIncome: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-8">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mb-6">
          <TrendingUpIcon className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Start Tracking Your Income
        </h2>
        <p className="text-default-500 max-w-md mx-auto mb-8">
          Add your income sources to get a complete picture of your household
          finances. Track salaries, freelance work, investments, and more.
        </p>
      </div>

      <div className="space-y-4 w-full max-w-sm">
        <Button
          className="w-full flex items-center gap-3"
          color="primary"
          size="lg"
          onPress={onAddIncome}
        >
          <PlusIcon className="w-5 h-5" />
          Add First Income Source
        </Button>
      </div>
    </div>
  );
}

export default function IncomePage() {
  const { state, addIncome, updateIncome, deleteIncome } = useBudget();
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [incomeToDelete, setIncomeToDelete] = useState<Income | null>(null);
  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    description: "",
    category: "salary" as Income["category"],
    frequency: "monthly" as Income["frequency"],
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
      handleAddIncome();
      // Clean up the URL parameter
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleAddIncome = () => {
    setEditingIncome(null);
    setFormData({
      memberId: "",
      amount: "",
      description: "",
      category: "salary",
      frequency: "monthly",
    });
    onOpen();
  };

  const handleEditIncome = (income: Income) => {
    setEditingIncome(income);
    setFormData({
      memberId: income.memberId,
      amount: income.amount.toString(),
      description: income.description,
      category: income.category,
      frequency: income.frequency,
    });
    onOpen();
  };

  const handleSaveIncome = () => {
    if (editingIncome) {
      // Update existing income
      updateIncome({
        ...editingIncome,
        ...formData,
        amount: parseFloat(formData.amount),
        date: editingIncome.date,
      });
    } else {
      // Add new income
      addIncome({
        memberId: formData.memberId,
        amount: parseFloat(formData.amount),
        description: formData.description,
        category: formData.category,
        frequency: formData.frequency,
        date: new Date(),
      });
    }
    onOpenChange();
  };

  const handleDeleteIncome = (incomeId: string) => {
    const income = state.income.find((i) => i.id === incomeId);

    if (income) {
      setIncomeToDelete(income);
      onDeleteOpen();
    }
  };

  const confirmDeleteIncome = () => {
    if (incomeToDelete) {
      deleteIncome(incomeToDelete.id);
      setIncomeToDelete(null);
    }
  };

  const getMemberName = (memberId: string) => {
    const member = state.members.find((m) => m.id === memberId);

    return member?.name || "Unknown";
  };

  const getCategoryColor = (
    category: Income["category"],
  ): "success" | "danger" | "default" | "primary" | "secondary" | "warning" => {
    switch (category) {
      case "salary":
        return "success";
      case "freelance":
        return "success";
      case "investment":
        return "success";
      case "business":
        return "success";
      default:
        return "success";
    }
  };

  const totalIncome = state.income.reduce((sum, income) => {
    const convertedAmount = convertToTimePeriod(
      income.amount,
      income.frequency,
      viewPeriod,
    );

    return sum + convertedAmount;
  }, 0);

  // Calculate member breakdown
  const memberBreakdown = state.members
    .map((member) => {
      const memberIncome = state.income.filter(
        (income) => income.memberId === member.id,
      );
      const totalAmount = memberIncome.reduce((sum, income) => {
        const convertedAmount = convertToTimePeriod(
          income.amount,
          income.frequency,
          viewPeriod,
        );

        return sum + convertedAmount;
      }, 0);

      return {
        memberId: member.id,
        totalAmount,
        count: memberIncome.length,
      };
    })
    .filter((member) => member.count > 0);

  return (
    <DefaultLayout>
      {state.income.length > 0 ? (
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Income Tracking
              </h1>
              <p className="text-default-500">
                Track and manage your household income sources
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
                onPress={handleAddIncome}
              >
                Add Income
              </Button>
            </div>
          </div>

          {/* Summary and Member Breakdown */}
          <MemberBreakdown
            memberData={memberBreakdown}
            members={state.members}
            title="Income Overview"
            totalAmount={totalIncome}
            totalCount={state.income.length}
            type="income"
            viewPeriod={viewPeriod}
          />

          {/* Income Entries */}
          <div className="space-y-4">
            {state.income.map((income) => (
              <Card
                key={income.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardBody className="p-4">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
                        <DollarSignIcon className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">
                          {income.description}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <Chip
                            color={getCategoryColor(income.category)}
                            size="sm"
                            variant="flat"
                          >
                            {income.category}
                          </Chip>
                          <Chip size="sm" variant="flat">
                            {income.frequency}
                          </Chip>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xl font-bold text-green-600">
                        £
                        {convertToTimePeriod(
                          income.amount,
                          income.frequency,
                          viewPeriod,
                        ).toLocaleString("en-GB", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      {income.frequency !== viewPeriod && (
                        <p className="text-sm text-default-500">
                          £
                          {income.amount.toLocaleString("en-GB", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          {income.frequency}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-default-500">
                      <div className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        <span>{getMemberName(income.memberId)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{income.date.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        onPress={() => handleEditIncome(income)}
                      >
                        <EditIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        isIconOnly
                        color="danger"
                        size="sm"
                        variant="light"
                        onPress={() => handleDeleteIncome(income.id)}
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
        <EmptyIncomeState onAddIncome={handleAddIncome} />
      )}

      {/* Add Income Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose: () => void) => (
            <>
              <ModalHeader>
                {editingIncome ? "Edit Income" : "Add New Income"}
              </ModalHeader>
              <ModalBody>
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
                  placeholder="Enter income description"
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
                      category: e.target.value as Income["category"],
                    })
                  }
                >
                  {incomeCategoryOptions.map((option) => (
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
                      frequency: e.target.value as Income["frequency"],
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
                <Button color="primary" onPress={handleSaveIncome}>
                  {editingIncome ? "Update" : "Add"} Income
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        cancelText="Cancel"
        confirmText="Delete Income"
        isOpen={isDeleteOpen}
        message={`Are you sure you want to delete the income "${incomeToDelete?.description}"? This action cannot be undone.`}
        title="Delete Income"
        variant="danger"
        onConfirm={confirmDeleteIncome}
        onOpenChange={onDeleteOpenChange}
      />
    </DefaultLayout>
  );
}
