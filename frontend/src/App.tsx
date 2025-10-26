import { Route, Routes } from "react-router-dom";

import DashboardPage from "@/pages/dashboard";
import HouseholdPage from "@/pages/household";
import IncomePage from "@/pages/income";
import ExpensesPage from "@/pages/expenses";
import SavingsPage from "@/pages/savings";

function App() {
  return (
    <Routes>
      <Route element={<DashboardPage />} path="/" />
      <Route element={<HouseholdPage />} path="/household" />
      <Route element={<IncomePage />} path="/income" />
      <Route element={<ExpensesPage />} path="/expenses" />
      <Route element={<SavingsPage />} path="/savings" />
    </Routes>
  );
}

export default App;
