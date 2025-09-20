import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Leads from './pages/Leads';
import Demos from './pages/Demos';
import Projects from './pages/Projects';
import Deals from './pages/Deals';
import AdminOperators from './pages/AdminOperators';
import AdminDashboard from './pages/AdminDashboard';
import AdminClients from './pages/AdminClients';
import { AuthProvider, useAuth } from './context/AuthContext';

// Protected route component for admin-only pages
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const isAdmin = user?.username === 'I' || user?.username === 'Mr J';
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

// Component to handle route persistence
function RouteHandler() {
  const location = useLocation();
  
  useEffect(() => {
    // Save current route to localStorage
    if (location.pathname !== '/') {
      localStorage.setItem('envaire_last_route', location.pathname);
    }
  }, [location.pathname]);
  
  return null;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  const [initialRoute, setInitialRoute] = useState<string | null>(null);
  
  useEffect(() => {
    // Get saved route on mount
    const savedRoute = localStorage.getItem('envaire_last_route');
    setInitialRoute(savedRoute);
  }, []);

  if (!isAuthenticated) {
    // Clear saved route when not authenticated
    localStorage.removeItem('envaire_last_route');
    return <Login />;
  }

  // If we have a saved route and haven't redirected yet, redirect to it
  if (initialRoute && window.location.pathname === '/') {
    window.history.replaceState(null, '', initialRoute);
  }

  return (
    <>
      <RouteHandler />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/demos" element={<Demos />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/deals" element={<AdminRoute><Deals /></AdminRoute>} />
        <Route path="/admin/operators" element={<AdminRoute><AdminOperators /></AdminRoute>} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/clients" element={<AdminRoute><AdminClients /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;