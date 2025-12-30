import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CentralDashboard from './pages/CentralDashboard';
import SubDashboard from './pages/SubDashboard';
import IssuerDashboard from './pages/IssuerDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/central"
            element={
              <ProtectedRoute allowedRoles={['central']}>
                <CentralDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/sub"
            element={
              <ProtectedRoute allowedRoles={['sub']}>
                <SubDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/issuer"
            element={
              <ProtectedRoute allowedRoles={['issuer']}>
                <IssuerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
