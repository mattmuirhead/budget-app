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
  PiggyBankIcon,
  CalendarIcon,
  UserIcon,
} from "lucide-react";

import DefaultLayout from "@/layouts/default";
import { Savings } from "@/types";
import { useBudget } from "@/contexts/BudgetContext";
import { savingsCategoryOptions, frequencyOptions } from "@/data/options";
import { convertSavingsToTimePeriod } from "@/utils/financialCalculations";
import MemberBreakdown from "@/components/member-breakdown";
import ConfirmationModal from "@/components/confirmation-modal";

function EmptySavingsState({ onAddSavings }: { onAddSavings: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-8">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-full flex items-center justify-center mb-6">
          <PiggyBankIcon className="w-12 h-12 text-yellow-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Start Building Your Savings
        </h2>
        <p className="text-default-500 max-w-md mx-auto mb-8">
          Track both personal and joint savings to reach your targets.
        </p>
      </div>

      <div className="space-y-4 w-full max-w-sm">
        <Button
          className="w-full flex items-center gap-3"
          color="primary"
          size="lg"
          onPress={onAddSavings}
        >
          <PlusIcon className="w-5 h-5" />
          Add First Savings Goal
        </Button>
      </div>
    </div>
  );
}

export default function SavingsPage() {
  const { state, addSavings, updateSavings, deleteSavings } = useBudget();
  const [editingSavings, setEditingSavings] = useState<Savings | null>(null);
  const [savingsToDelete, setSavingsToDelete] = useState<Savings | null>(null);
  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    description: "",
    category: "emergency" as Savings["category"],
    savingsType: "personal" as Savings["savingsType"],
    frequency: "monthly" as Savings["frequency"],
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
      handleAddSavings();
      // Clean up the URL parameter
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleAddSavings = () => {
    setEditingSavings(null);
    setFormData({
      memberId: "",
      amount: "",
      description: "",
      category: "emergency",
      savingsType: "personal",
      frequency: "monthly",
    });
    onOpen();
  };

  const handleEditSavings = (savings: Savings) => {
    setEditingSavings(savings);
    setFormData({
      memberId: savings.memberId,
      amount: savings.amount.toString(),
      description: savings.description,
      category: savings.category,
      savingsType: savings.savingsType,
      frequency: savings.frequency,
    });
    onOpen();
  };

  const handleSaveSavings = () => {
    if (editingSavings) {
      // Update existing savings
      updateSavings({
        ...editingSavings,
        ...formData,
        memberId:
          formData.savingsType === "joint" ? "household" : formData.memberId,
        amount: parseFloat(formData.amount),
        date: editingSavings.date,
      });
    } else {
      // Add new savings
      addSavings({
        memberId:
          formData.savingsType === "joint" ? "household" : formData.memberId,
        amount: parseFloat(formData.amount),
        description: formData.description,
        category: formData.category,
        savingsType: formData.savingsType,
        frequency: formData.frequency,
        date: new Date(),
      });
    }
    onOpenChange();
  };

  const handleDeleteSavings = (savingsId: string) => {
    const savings = state.savings.find((s) => s.id === savingsId);

    if (savings) {
      setSavingsToDelete(savings);
      onDeleteOpen();
    }
  };

  const confirmDeleteSavings = () => {
    if (savingsToDelete) {
      deleteSavings(savingsToDelete.id);
      setSavingsToDelete(null);
    }
  };

  const getMemberName = (
    memberId: string,
    savingsType: Savings["savingsType"],
  ) => {
    if (savingsType === "joint" || memberId === "household") {
      return "Household";
    }
    const member = state.members.find((m) => m.id === memberId);

    return member?.name || "Unknown";
  };

  const getCategoryColor = (
    category: Savings["category"],
  ): "success" | "danger" | "default" | "primary" | "secondary" | "warning" => {
    switch (category) {
      case "emergency":
        return "warning";
      case "retirement":
        return "warning";
      case "vacation":
        return "warning";
      case "education":
        return "warning";
      case "home":
        return "warning";
      case "car":
        return "warning";
      case "investment":
        return "warning";
      case "other":
        return "warning";
      default:
        return "warning";
    }
  };

  const totalSavings = state.savings.reduce((sum, savings) => {
    const convertedAmount = convertSavingsToTimePeriod(
      savings.amount,
      savings.frequency,
      viewPeriod,
    );

    return sum + convertedAmount;
  }, 0);

  // Calculate member breakdown (only personal savings)
  const memberBreakdown = state.members
    .map((member) => {
      const memberSavings = state.savings.filter(
        (savings) =>
          savings.memberId === member.id && savings.savingsType === "personal",
      );
      const totalAmount = memberSavings.reduce((sum, savings) => {
        const convertedAmount = convertSavingsToTimePeriod(
          savings.amount,
          savings.frequency,
          viewPeriod,
        );

        return sum + convertedAmount;
      }, 0);

      return {
        memberId: member.id,
        totalAmount,
        count: memberSavings.length,
      };
    })
    .filter((member) => member.count > 0);

  // Add joint savings breakdown
  const jointSavings = state.savings.filter(
    (savings) => savings.savingsType === "joint",
  );

  if (jointSavings.length > 0) {
    const jointTotal = jointSavings.reduce((sum, savings) => {
      const convertedAmount = convertSavingsToTimePeriod(
        savings.amount,
        savings.frequency,
        viewPeriod,
      );

      return sum + convertedAmount;
    }, 0);

    memberBreakdown.push({
      memberId: "household",
      totalAmount: jointTotal,
      count: jointSavings.length,
    });
  }

  return (
    <DefaultLayout>
      {state.savings.length > 0 ? (
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Savings Tracking
              </h1>
              <p className="text-default-500">
                Track and manage your household savings goals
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
                onPress={handleAddSavings}
              >
                Add Savings
              </Button>
            </div>
          </div>

          {/* Summary and Member Breakdown */}
          <MemberBreakdown
            memberData={memberBreakdown}
            members={state.members}
            title="Savings Overview"
            totalAmount={totalSavings}
            totalCount={state.savings.length}
            type="savings"
            viewPeriod={viewPeriod}
          />

          {/* Savings Entries */}
          <div className="space-y-4">
            {state.savings.map((savings) => (
              <Card
                key={savings.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardBody className="p-4">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="p-2 bg-yellow-100 rounded-lg flex-shrink-0">
                        <PiggyBankIcon className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">
                          {savings.description}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <Chip
                            color={getCategoryColor(savings.category)}
                            size="sm"
                            variant="flat"
                          >
                            {savings.category}
                          </Chip>
                          <Chip
                            color={
                              savings.savingsType === "joint"
                                ? "success"
                                : "default"
                            }
                            size="sm"
                            variant="flat"
                          >
                            {savings.savingsType === "joint"
                              ? "Joint"
                              : "Personal"}
                          </Chip>
                          <Chip size="sm" variant="flat">
                            {savings.frequency}
                          </Chip>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xl font-bold text-yellow-600">
                        £
                        {convertSavingsToTimePeriod(
                          savings.amount,
                          savings.frequency,
                          viewPeriod,
                        ).toLocaleString("en-GB", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      {savings.frequency !== viewPeriod && (
                        <p className="text-sm text-default-500">
                          £
                          {savings.amount.toLocaleString("en-GB", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          {savings.frequency}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-default-500">
                      <div className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        <span>
                          {getMemberName(savings.memberId, savings.savingsType)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{savings.date.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        onPress={() => handleEditSavings(savings)}
                      >
                        <EditIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        isIconOnly
                        color="danger"
                        size="sm"
                        variant="light"
                        onPress={() => handleDeleteSavings(savings.id)}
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
        <EmptySavingsState onAddSavings={handleAddSavings} />
      )}

      {/* Add Savings Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose: () => void) => (
            <>
              <ModalHeader>
                {editingSavings ? "Edit Savings" : "Add New Savings"}
              </ModalHeader>
              <ModalBody>
                <Select
                  isRequired
                  label="Savings Type"
                  placeholder="Select savings type"
                  selectedKeys={[formData.savingsType]}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    const newSavingsType = e.target
                      .value as Savings["savingsType"];

                    setFormData({
                      ...formData,
                      savingsType: newSavingsType,
                      // Clear memberId when switching to joint savings
                      memberId:
                        newSavingsType === "joint" ? "" : formData.memberId,
                    });
                  }}
                >
                  <SelectItem key="personal">Personal Savings</SelectItem>
                  <SelectItem key="joint">Joint Savings</SelectItem>
                </Select>
                {formData.savingsType === "personal" && (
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
                  placeholder="Enter savings description"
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
                      category: e.target.value as Savings["category"],
                    })
                  }
                >
                  {savingsCategoryOptions.map((option) => (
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
                      frequency: e.target.value as Savings["frequency"],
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
                <Button color="primary" onPress={handleSaveSavings}>
                  {editingSavings ? "Update" : "Add"} Savings
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        cancelText="Cancel"
        confirmText="Delete Savings"
        isOpen={isDeleteOpen}
        message={`Are you sure you want to delete the savings "${savingsToDelete?.description}"? This action cannot be undone.`}
        title="Delete Savings"
        variant="danger"
        onConfirm={confirmDeleteSavings}
        onOpenChange={onDeleteOpenChange}
      />
    </DefaultLayout>
  );
}
