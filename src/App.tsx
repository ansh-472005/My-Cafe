import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

// Pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderTracking from './pages/OrderTracking';
import Login from './pages/Login';
import Register from './pages/Register';
import Contact from './pages/Contact';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminProducts from './pages/Admin/Products';
import AdminOrders from './pages/Admin/Orders';
import AdminCategories from './pages/Admin/Categories';
import AdminTestimonials from './pages/Admin/Testimonials';
import AdminMessages from './pages/Admin/Messages';
import AdminSettings from './pages/Admin/Settings';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import AdminLayout from './components/Layout/AdminLayout';
import PrivateRoute from './components/Auth/PrivateRoute';
import AdminRoute from './components/Auth/AdminRoute';
import ErrorBoundary from './components/UI/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

const AdminWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <AdminRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminRoute>
  );
};

const AppContent = () => {
  const { isAdmin } = useAuth();
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCF8] text-[#2C1810]">
      {!isAdmin && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          
          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/my-orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
          <Route path="/order/:trackingNumber" element={<OrderTracking />} />
          <Route path="/track-order" element={<OrderTracking />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminWrapper><AdminDashboard /></AdminWrapper>} />
          <Route path="/admin/products" element={<AdminWrapper><AdminProducts /></AdminWrapper>} />
          <Route path="/admin/orders" element={<AdminWrapper><AdminOrders /></AdminWrapper>} />
          <Route path="/admin/categories" element={<AdminWrapper><AdminCategories /></AdminWrapper>} />
          <Route path="/admin/testimonials" element={<AdminWrapper><AdminTestimonials /></AdminWrapper>} />
          <Route path="/admin/messages" element={<AdminWrapper><AdminMessages /></AdminWrapper>} />
          <Route path="/admin/settings" element={<AdminWrapper><AdminSettings /></AdminWrapper>} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <Router>
            <AppContent />
          </Router>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
