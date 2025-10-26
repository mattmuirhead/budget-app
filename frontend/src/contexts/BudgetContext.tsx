import React, { createContext, useContext, useReducer, ReactNode } from "react";

import {
  HouseholdMember,
  Income,
  Expense,
  Savings,
  IncomeSharingConfig,
  SavingsSplittingConfig,
} from "@/types";
// Mock data imports commented out - can be re-enabled by uncommenting the line below
// import { mockMembers, mockIncome, mockExpenses, mockSavings } from '@/data/mockData';

// State interface
interface BudgetState {
  members: HouseholdMember[];
  income: Income[];
  expenses: Expense[];
  savings: Savings[];
  billSplittingMethod: "equal" | "income_ratio";
  incomeSharing: IncomeSharingConfig;
  savingsSplitting: SavingsSplittingConfig;
}

// Action types
type BudgetAction =
  | { type: "ADD_MEMBER"; payload: HouseholdMember }
  | { type: "UPDATE_MEMBER"; payload: HouseholdMember }
  | { type: "DELETE_MEMBER"; payload: string }
  | { type: "ADD_INCOME"; payload: Income }
  | { type: "UPDATE_INCOME"; payload: Income }
  | { type: "DELETE_INCOME"; payload: string }
  | { type: "ADD_EXPENSE"; payload: Expense }
  | { type: "UPDATE_EXPENSE"; payload: Expense }
  | { type: "DELETE_EXPENSE"; payload: string }
  | { type: "ADD_SAVINGS"; payload: Savings }
  | { type: "UPDATE_SAVINGS"; payload: Savings }
  | { type: "DELETE_SAVINGS"; payload: string }
  | { type: "SET_MEMBERS"; payload: HouseholdMember[] }
  | { type: "SET_INCOME"; payload: Income[] }
  | { type: "SET_EXPENSES"; payload: Expense[] }
  | { type: "SET_SAVINGS"; payload: Savings[] }
  | { type: "SET_BILL_SPLITTING_METHOD"; payload: "equal" | "income_ratio" }
  | { type: "SET_INCOME_SHARING"; payload: boolean }
  | { type: "SET_SAVINGS_SPLITTING"; payload: SavingsSplittingConfig };

// Helper function to get initial state from localStorage
const getInitialState = (): BudgetState => {
  if (typeof window !== "undefined") {
    const savedBillSplittingMethod = localStorage.getItem(
      "billSplittingMethod",
    );
    const savedSavingsSplitting = localStorage.getItem("savingsSplitting");

    // Clear any existing incomeSharing value to ensure clean default state
    localStorage.removeItem("incomeSharing");

    let savingsSplittingConfig = {
      method: "equal" as const,
      createdAt: new Date(),
    };

    if (savedSavingsSplitting) {
      try {
        const parsed = JSON.parse(savedSavingsSplitting);

        savingsSplittingConfig = {
          method: parsed.method || "equal",
          createdAt: parsed.createdAt ? new Date(parsed.createdAt) : new Date(),
        };
      } catch {
        // If parsing fails, use default config
      }
    }

    return {
      members: [], // Mock data disconnected - start with empty array
      income: [], // Mock data disconnected - start with empty array
      expenses: [], // Mock data disconnected - start with empty array
      savings: [], // Mock data disconnected - start with empty array
      billSplittingMethod:
        (savedBillSplittingMethod as "equal" | "income_ratio") || "equal",
      incomeSharing: {
        isEnabled: false, // Always default to disabled
        createdAt: new Date(),
      },
      savingsSplitting: savingsSplittingConfig,
    };
  }

  return {
    members: [], // Mock data disconnected - start with empty array
    income: [], // Mock data disconnected - start with empty array
    expenses: [], // Mock data disconnected - start with empty array
    savings: [], // Mock data disconnected - start with empty array
    billSplittingMethod: "equal",
    incomeSharing: {
      isEnabled: false,
      createdAt: new Date(),
    },
    savingsSplitting: {
      method: "equal",
      createdAt: new Date(),
    },
  };
};

// Initial state
const initialState: BudgetState = getInitialState();

// Reducer
function budgetReducer(state: BudgetState, action: BudgetAction): BudgetState {
  switch (action.type) {
    case "ADD_MEMBER":
      return {
        ...state,
        members: [...state.members, action.payload],
      };
    case "UPDATE_MEMBER":
      return {
        ...state,
        members: state.members.map((member) =>
          member.id === action.payload.id ? action.payload : member,
        ),
      };
    case "DELETE_MEMBER":
      const remainingMembers = state.members.filter(
        (member) => member.id !== action.payload,
      );

      return {
        ...state,
        members: remainingMembers,
        income: state.income.filter(
          (income) => income.memberId !== action.payload,
        ),
        expenses: state.expenses.filter(
          (expense) => expense.memberId !== action.payload,
        ),
        savings: state.savings.filter(
          (savings) => savings.memberId !== action.payload,
        ),
        // Disable income sharing if only one member remains
        incomeSharing:
          remainingMembers.length <= 1
            ? { isEnabled: false, createdAt: new Date() }
            : state.incomeSharing,
      };
    case "ADD_INCOME":
      return {
        ...state,
        income: [...state.income, action.payload],
      };
    case "UPDATE_INCOME":
      return {
        ...state,
        income: state.income.map((income) =>
          income.id === action.payload.id ? action.payload : income,
        ),
      };
    case "DELETE_INCOME":
      return {
        ...state,
        income: state.income.filter((income) => income.id !== action.payload),
      };
    case "ADD_EXPENSE":
      return {
        ...state,
        expenses: [...state.expenses, action.payload],
      };
    case "UPDATE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.map((expense) =>
          expense.id === action.payload.id ? action.payload : expense,
        ),
      };
    case "DELETE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.filter(
          (expense) => expense.id !== action.payload,
        ),
      };
    case "ADD_SAVINGS":
      return {
        ...state,
        savings: [...state.savings, action.payload],
      };
    case "UPDATE_SAVINGS":
      return {
        ...state,
        savings: state.savings.map((savings) =>
          savings.id === action.payload.id ? action.payload : savings,
        ),
      };
    case "DELETE_SAVINGS":
      return {
        ...state,
        savings: state.savings.filter(
          (savings) => savings.id !== action.payload,
        ),
      };
    case "SET_MEMBERS":
      return {
        ...state,
        members: action.payload,
      };
    case "SET_INCOME":
      return {
        ...state,
        income: action.payload,
      };
    case "SET_EXPENSES":
      return {
        ...state,
        expenses: action.payload,
      };
    case "SET_SAVINGS":
      return {
        ...state,
        savings: action.payload,
      };
    case "SET_BILL_SPLITTING_METHOD":
      return {
        ...state,
        billSplittingMethod: action.payload,
      };
    case "SET_INCOME_SHARING":
      return {
        ...state,
        incomeSharing: {
          isEnabled: action.payload,
          createdAt: new Date(),
        },
        // Auto-set bill splitting to equal when income sharing is enabled
        billSplittingMethod: action.payload
          ? "equal"
          : state.billSplittingMethod,
        // Auto-set savings splitting to equal when income sharing is enabled
        savingsSplitting: action.payload
          ? { method: "equal", createdAt: new Date() }
          : state.savingsSplitting,
      };
    case "SET_SAVINGS_SPLITTING":
      return {
        ...state,
        savingsSplitting: action.payload,
      };
    default:
      return state;
  }
}

// Context interface
interface BudgetContextType {
  state: BudgetState;
  dispatch: React.Dispatch<BudgetAction>;
  // Helper functions
  addMember: (member: Omit<HouseholdMember, "id" | "createdAt">) => void;
  updateMember: (member: HouseholdMember) => void;
  deleteMember: (id: string) => void;
  addIncome: (income: Omit<Income, "id" | "createdAt">) => void;
  updateIncome: (income: Income) => void;
  deleteIncome: (id: string) => void;
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  addSavings: (savings: Omit<Savings, "id" | "createdAt">) => void;
  updateSavings: (savings: Savings) => void;
  deleteSavings: (id: string) => void;
  setBillSplittingMethod: (method: "equal" | "income_ratio") => void;
  setIncomeSharing: (enabled: boolean) => void;
  setSavingsSplitting: (config: SavingsSplittingConfig) => void;
}

// Create context
const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

// Provider component
export function BudgetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(budgetReducer, initialState);

  // Helper functions
  const addMember = (memberData: Omit<HouseholdMember, "id" | "createdAt">) => {
    const member: HouseholdMember = {
      ...memberData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    dispatch({ type: "ADD_MEMBER", payload: member });
  };

  const updateMember = (member: HouseholdMember) => {
    dispatch({ type: "UPDATE_MEMBER", payload: member });
  };

  const deleteMember = (id: string) => {
    dispatch({ type: "DELETE_MEMBER", payload: id });
  };

  const addIncome = (incomeData: Omit<Income, "id" | "createdAt">) => {
    const income: Income = {
      ...incomeData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    dispatch({ type: "ADD_INCOME", payload: income });
  };

  const updateIncome = (income: Income) => {
    dispatch({ type: "UPDATE_INCOME", payload: income });
  };

  const deleteIncome = (id: string) => {
    dispatch({ type: "DELETE_INCOME", payload: id });
  };

  const addExpense = (expenseData: Omit<Expense, "id" | "createdAt">) => {
    const expense: Expense = {
      ...expenseData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    dispatch({ type: "ADD_EXPENSE", payload: expense });
  };

  const updateExpense = (expense: Expense) => {
    dispatch({ type: "UPDATE_EXPENSE", payload: expense });
  };

  const deleteExpense = (id: string) => {
    dispatch({ type: "DELETE_EXPENSE", payload: id });
  };

  const addSavings = (savingsData: Omit<Savings, "id" | "createdAt">) => {
    const savings: Savings = {
      ...savingsData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    dispatch({ type: "ADD_SAVINGS", payload: savings });
  };

  const updateSavings = (savings: Savings) => {
    dispatch({ type: "UPDATE_SAVINGS", payload: savings });
  };

  const deleteSavings = (id: string) => {
    dispatch({ type: "DELETE_SAVINGS", payload: id });
  };

  const setBillSplittingMethod = (method: "equal" | "income_ratio") => {
    dispatch({ type: "SET_BILL_SPLITTING_METHOD", payload: method });
    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("billSplittingMethod", method);
    }
  };

  const setIncomeSharing = (enabled: boolean) => {
    // Don't allow income sharing if there's only one member
    if (enabled && state.members.length <= 1) {
      return;
    }
    dispatch({ type: "SET_INCOME_SHARING", payload: enabled });
    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("incomeSharing", enabled.toString());
    }
  };

  const setSavingsSplitting = (config: SavingsSplittingConfig) => {
    dispatch({ type: "SET_SAVINGS_SPLITTING", payload: config });
    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("savingsSplitting", JSON.stringify(config));
    }
  };

  const value: BudgetContextType = {
    state,
    dispatch,
    addMember,
    updateMember,
    deleteMember,
    addIncome,
    updateIncome,
    deleteIncome,
    addExpense,
    updateExpense,
    deleteExpense,
    addSavings,
    updateSavings,
    deleteSavings,
    setBillSplittingMethod,
    setIncomeSharing,
    setSavingsSplitting,
  };

  return (
    <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
  );
}

// Hook to use the context
export function useBudget() {
  const context = useContext(BudgetContext);

  if (context === undefined) {
    throw new Error("useBudget must be used within a BudgetProvider");
  }

  return context;
}
