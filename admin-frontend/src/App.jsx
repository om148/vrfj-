import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AdminLayout from "./layouts/AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import AddProduct from "./pages/AddProduct";
import ProductList from "./pages/ProductList";
import AddCategory from "./pages/AddCategory";
import EditCategory from "./pages/EditCategory";
import ViewCategory from "./pages/ViewCategory";
import Orders from "./pages/Orders";
import Feedback from "./pages/Feedback";
import Occasions from "./pages/Occasions";
import Payment from "./pages/Payment";
import ContactMessages from "./pages/ContactMessages";
import Users from "./pages/Users";
import Reports from "./pages/Reports";
import OrderReports from "./pages/OrderReports";
import StockReports from "./pages/StockReports";
import UserReports from "./pages/UserReports";



export function App() {
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        {/* Login Route - Redirect to Dashboard */}
        <Route path="/login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route path="/" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/add-product" element={<ProtectedRoute><AdminLayout><AddProduct /></AdminLayout></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><AdminLayout><ProductList /></AdminLayout></ProtectedRoute>} />
        <Route path="/add-category" element={<ProtectedRoute><AdminLayout><AddCategory /></AdminLayout></ProtectedRoute>} />
        <Route path="/edit-category/:id" element={<ProtectedRoute><AdminLayout><EditCategory /></AdminLayout></ProtectedRoute>} />
        <Route path="/categories" element={<ProtectedRoute><AdminLayout><ViewCategory /></AdminLayout></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><AdminLayout><Orders /></AdminLayout></ProtectedRoute>} />
        <Route path="/contact-messages" element={<ProtectedRoute><AdminLayout><ContactMessages /></AdminLayout></ProtectedRoute>} />
        <Route path="/feedback" element={<ProtectedRoute><AdminLayout><Feedback /></AdminLayout></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><AdminLayout><Reports /></AdminLayout></ProtectedRoute>} />

        <Route path="/reports/orders" element={<ProtectedRoute><AdminLayout><OrderReports /></AdminLayout></ProtectedRoute>} />
        <Route path="/reports/payments" element={<ProtectedRoute><AdminLayout><Payment /></AdminLayout></ProtectedRoute>} />
        <Route path="/reports/stock" element={<ProtectedRoute><AdminLayout><StockReports /></AdminLayout></ProtectedRoute>} />
        <Route path="/reports/users" element={<ProtectedRoute><AdminLayout><UserReports /></AdminLayout></ProtectedRoute>} />
        <Route path="/occasions" element={<ProtectedRoute><AdminLayout><Occasions /></AdminLayout></ProtectedRoute>} />
        <Route path="/payments" element={<ProtectedRoute><AdminLayout><Payment /></AdminLayout></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute><AdminLayout><Users /></AdminLayout></ProtectedRoute>} />
      </Routes>
    </>
  );
}

export default App;