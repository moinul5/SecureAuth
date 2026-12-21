import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import {
  VulnerableLogin,
  VulnerableRegister,
  VulnerableProfile,
} from './pages/VulnerablePages.jsx';

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/vulnerable/login" element={<VulnerableLogin />} />
        <Route path="/vulnerable/register" element={<VulnerableRegister />} />
        <Route path="/vulnerable/profile" element={<VulnerableProfile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
