/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import DMDashboard from './pages/DMDashboard';
import PlayerDashboard from './pages/PlayerDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<ProtectedRoute allowedRole="dm" />}>
            <Route path="/dm-dashboard" element={<DMDashboard />} />
          </Route>
          <Route element={<ProtectedRoute allowedRole="player" />}>
            <Route path="/player/:id" element={<PlayerDashboard />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
