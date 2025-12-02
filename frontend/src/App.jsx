import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Maintenance/Members";
import Products from "./pages/Maintenance/Products";
import Users from "./pages/Maintenance/Users";
import CheckAvailability from "./pages/Transactions/CheckAvailability";
import IssueBook from "./pages/Transactions/IssueBook";
import ReturnBook from "./pages/Transactions/ReturnBook";
import BooksReport from "./pages/Reports/BooksReport";
import MoviesReport from "./pages/Reports/MoviesReport";
import ActiveMemberships from "./pages/Reports/ActiveMemberships";
import ActiveIssues from "./pages/Reports/ActiveIssues";
import OverdueReturns from "./pages/Reports/OverdueReturns";

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !user.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Maintenance Routes - Admin Only */}
        <Route path="maintenance">
          <Route
            path="members"
            element={
              <ProtectedRoute adminOnly>
                <Members />
              </ProtectedRoute>
            }
          />
          <Route
            path="products"
            element={
              <ProtectedRoute adminOnly>
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRoute adminOnly>
                <Users />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Transaction Routes */}
        <Route path="transactions">
          <Route path="check-availability" element={<CheckAvailability />} />
          <Route path="issue" element={<IssueBook />} />
          <Route path="return" element={<ReturnBook />} />
        </Route>

        {/* Report Routes */}
        <Route path="reports">
          <Route path="books" element={<BooksReport />} />
          <Route path="movies" element={<MoviesReport />} />
          <Route path="active-memberships" element={<ActiveMemberships />} />
          <Route path="active-issues" element={<ActiveIssues />} />
          <Route path="overdue-returns" element={<OverdueReturns />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
