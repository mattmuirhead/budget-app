import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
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
import { Switch } from "@heroui/switch";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  UserIcon,
  MailIcon,
  CalculatorIcon,
  ShareIcon,
  PiggyBankIcon,
  UsersIcon,
} from "lucide-react";

import DefaultLayout from "@/layouts/default";
import { HouseholdMember } from "@/types";
import { useBudget } from "@/contexts/BudgetContext";
import { getBillSplittingConfigs } from "@/utils/financialCalculations";
import ConfirmationModal from "@/components/confirmation-modal";

function EmptyHouseholdState({ onAddMember }: { onAddMember: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-8">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mb-6">
          <UsersIcon className="w-12 h-12 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Set Up Your Household
        </h2>
        <p className="text-default-500 max-w-md mx-auto mb-8">
          Start by adding household members to track income, expenses, and
          savings. You can add yourself and other family members or roommates.
        </p>
      </div>

      <div className="space-y-4 w-full max-w-sm">
        <Button
          className="w-full flex items-center gap-3"
          color="primary"
          size="lg"
          onPress={onAddMember}
        >
          <PlusIcon className="w-5 h-5" />
          Add First Member
        </Button>
      </div>
    </div>
  );
}

export default function HouseholdPage() {
  const {
    state,
    addMember,
    updateMember,
    deleteMember,
    setBillSplittingMethod,
    setIncomeSharing,
    setSavingsSplitting,
  } = useBudget();
  const [editingMember, setEditingMember] = useState<HouseholdMember | null>(
    null,
  );
  const [memberToDelete, setMemberToDelete] = useState<HouseholdMember | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onOpenChange: onDeleteOpenChange,
  } = useDisclosure();

  const handleAddMember = () => {
    setEditingMember(null);
    setFormData({ name: "", email: "" });
    onOpen();
  };

  const handleEditMember = (member: HouseholdMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      email: member.email || "",
    });
    onOpen();
  };

  const handleSaveMember = () => {
    if (editingMember) {
      // Update existing member
      updateMember({ ...editingMember, ...formData });
    } else {
      // Add new member
      addMember({
        name: formData.name,
        email: formData.email,
        isActive: true,
      });
    }
    onOpenChange();
  };

  const handleDeleteMember = (memberId: string) => {
    const member = state.members.find((m) => m.id === memberId);

    if (member) {
      setMemberToDelete(member);
      onDeleteOpen();
    }
  };

  const confirmDeleteMember = () => {
    if (memberToDelete) {
      deleteMember(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  return (
    <DefaultLayout>
      {state.members.length > 0 ? (
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Household Management
              </h1>
              <p className="text-default-500">
                Manage your household members and their roles
              </p>
            </div>
            <Button
              className="self-start sm:self-auto"
              color="primary"
              startContent={<PlusIcon className="w-4 h-4" />}
              onPress={handleAddMember}
            >
              Add Member
            </Button>
          </div>

          {/* Members Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {state.members.map((member) => (
              <Card
                key={member.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <UserIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{member.name}</h3>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      onPress={() => handleEditMember(member)}
                    >
                      <EditIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      isIconOnly
                      color="danger"
                      size="sm"
                      variant="light"
                      onPress={() => handleDeleteMember(member.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  {member.email && (
                    <div className="flex items-center gap-2 text-sm text-default-500">
                      <MailIcon className="w-4 h-4" />
                      <span>{member.email}</span>
                    </div>
                  )}
                  <div className="mt-4 text-xs text-default-400">
                    Added {member.createdAt.toLocaleDateString()}
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* Household Options - Only show when there are members */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CalculatorIcon className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Household Options</h3>
                  <p className="text-sm text-default-500">
                    Configure income sharing and bill splitting for your
                    household
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardBody className="space-y-6">
              {/* Income Sharing Section - Only show when there are 2+ members */}
              {state.members.length > 1 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <ShareIcon className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium">Income Sharing</h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <Switch
                      isSelected={state.incomeSharing.isEnabled}
                      size="lg"
                      onValueChange={setIncomeSharing}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {state.incomeSharing.isEnabled
                            ? "Income Sharing Enabled"
                            : "Income Sharing Disabled"}
                        </span>
                        <span className="text-xs text-default-500">
                          {state.incomeSharing.isEnabled
                            ? "All household members receive an equal share of combined income. Bill splitting is automatically set to 50/50."
                            : "Each member keeps their individual income. Bill splitting can be configured separately."}
                        </span>
                      </div>
                    </Switch>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-default-50 border border-default-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-default-500 rounded-full" />
                    <span className="text-sm font-medium text-default-700">
                      Income sharing requires at least 2 household members
                    </span>
                  </div>
                  <p className="text-xs text-default-600 mt-1">
                    Add another household member to enable income sharing and
                    bill splitting features.
                  </p>
                </div>
              )}

              {/* Bill Splitting Section - Only show when income sharing is disabled and 2+ members */}
              {!state.incomeSharing.isEnabled && state.members.length > 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CalculatorIcon className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium">Bill Splitting</h4>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <Select
                      className="w-full sm:w-64"
                      label="Bill Splitting Method"
                      placeholder="Select method"
                      selectedKeys={[state.billSplittingMethod]}
                      onChange={(e) =>
                        setBillSplittingMethod(
                          e.target.value as "equal" | "income_ratio",
                        )
                      }
                    >
                      {getBillSplittingConfigs().map((config) => (
                        <SelectItem key={config.type}>{config.name}</SelectItem>
                      ))}
                    </Select>
                    <div className="text-sm text-default-500">
                      {state.billSplittingMethod === "equal"
                        ? "All shared expenses will be split equally between household members (50/50)."
                        : "Shared expenses will be split based on each member's income ratio. Members with higher income will pay a larger portion of shared expenses."}
                    </div>
                  </div>
                </div>
              )}

              {/* Savings Splitting Section - Only show when income sharing is disabled and 2+ members */}
              {!state.incomeSharing.isEnabled && state.members.length > 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <PiggyBankIcon className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium">Savings Splitting</h4>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <Select
                      className="w-full sm:w-64"
                      label="Savings Splitting Method"
                      placeholder="Select method"
                      selectedKeys={[state.savingsSplitting.method]}
                      onChange={(e) =>
                        setSavingsSplitting({
                          method: e.target.value as "equal" | "income_ratio",
                          createdAt: new Date(),
                        })
                      }
                    >
                      <SelectItem key="equal">Equal Split (50/50)</SelectItem>
                      <SelectItem key="income_ratio">
                        Split by Income Ratio
                      </SelectItem>
                    </Select>
                    <div className="text-sm text-default-500">
                      {state.savingsSplitting.method === "equal"
                        ? "Joint savings contributions will be split equally between household members (50/50)."
                        : "Joint savings contributions will be split based on each member's income ratio. Members with higher income will contribute a larger portion."}
                    </div>
                  </div>
                </div>
              )}

              {/* Show info when income sharing is enabled */}
              {state.incomeSharing.isEnabled && (
                <>
                  <div className="p-4 bg-success-50 border border-success-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-success-500 rounded-full" />
                      <span className="text-sm font-medium text-success-700">
                        Bill splitting automatically set to 50/50
                      </span>
                    </div>
                    <p className="text-xs text-success-600 mt-1">
                      When income sharing is enabled, all shared expenses are
                      automatically split equally between household members.
                    </p>
                  </div>
                  <div className="p-4 bg-success-50 border border-success-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-success-500 rounded-full" />
                      <span className="text-sm font-medium text-success-700">
                        Savings splitting automatically set to 50/50
                      </span>
                    </div>
                    <p className="text-xs text-success-600 mt-1">
                      When income sharing is enabled, all joint savings
                      contributions are automatically split equally between
                      household members.
                    </p>
                  </div>
                </>
              )}
            </CardBody>
          </Card>
        </div>
      ) : (
        <EmptyHouseholdState onAddMember={handleAddMember} />
      )}

      {/* Add Member Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose: () => void) => (
            <>
              <ModalHeader>
                {editingMember ? "Edit Member" : "Add New Member"}
              </ModalHeader>
              <ModalBody>
                <Input
                  isRequired
                  label="Name"
                  placeholder="Enter member's name"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
                <Input
                  label="Email"
                  placeholder="Enter email address"
                  type="email"
                  value={formData.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onPress={handleSaveMember}>
                  {editingMember ? "Update" : "Add"} Member
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        cancelText="Cancel"
        confirmText="Delete Member"
        isOpen={isDeleteOpen}
        message={`Are you sure you want to delete ${memberToDelete?.name}? This will also remove all their associated income, expenses, and savings. This action cannot be undone.`}
        title="Delete Member"
        variant="danger"
        onConfirm={confirmDeleteMember}
        onOpenChange={onDeleteOpenChange}
      />
    </DefaultLayout>
  );
}
