import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import TeamSettings from './pages/TeamSettings';
import FilterBar from './components/FilterBar';
import SubscriptionTable from './components/SubscriptionTable';
import SubscriptionModal from './components/SubscriptionModal';
import { api } from './services/api'; // Switched to real API
import './styles/global.css';

function Dashboard() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [filters, setFilters] = useState({
    status: 'active',
    interval: 'all',
    owner: 'all',
    search: ''
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);

  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();

  /* Removed duplicate declarations */

  const loadData = async () => {
    if (!userProfile?.companyCode) return;
    const data = await api.fetchSubscriptions(userProfile.companyCode);
    setSubscriptions(data);
  };

  useEffect(() => {
    if (userProfile?.companyCode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]); // Reload when userProfile is ready

  const filteredSubscriptions = useMemo(() => {
    return subscriptions
      .filter(sub => {
        if (filters.status !== 'all' && sub.status !== filters.status) return false;
        if (filters.interval !== 'all' && sub.interval !== filters.interval) return false;
        if (filters.owner !== 'all' && sub.owner !== filters.owner) return false;
        if (filters.search && !sub.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        if (!a.renewalDate) return 1;
        if (!b.renewalDate) return -1;
        return new Date(a.renewalDate) - new Date(b.renewalDate);
      });
  }, [subscriptions, filters]);

  const handleAddClick = () => {
    setEditingSub(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (sub) => {
    setEditingSub(sub);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    if (!userProfile?.companyCode) {
      alert("Company info Missing");
      return;
    }

    if (editingSub) {
      const updated = await api.updateSubscription(data);
      setSubscriptions(prev => prev.map(p => p.id === updated.id ? updated : p));
    } else {
      const created = await api.addSubscription(data, userProfile.companyCode);
      setSubscriptions(prev => [...prev, created]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    const target = subscriptions.find(s => s.id === id);
    if (target) {
      const updated = await api.updateSubscription({ ...target, status: 'inactive' });
      setSubscriptions(prev => prev.map(p => p.id === updated.id ? updated : p));
    }
    setIsModalOpen(false);
  };


  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="container">
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        marginTop: '2rem'
      }}>
        <div>
          <h1>AI課金管理台帳</h1>
          {userProfile && (
            <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '5px' }}>
              会社コード: {userProfile.companyCode} | ユーザー: {userProfile.displayName} |
              <Link to="/team-settings" style={{ marginLeft: '8px', color: '#007bff' }}>チーム設定</Link>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleAddClick}
            style={{
              background: 'var(--color-primary)',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: 'var(--radius-md)',
              fontWeight: '600',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            ＋ 新規登録
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: 'var(--radius-md)',
              fontWeight: '600',
            }}
          >
            ログアウト
          </button>
        </div>
      </header>

      <FilterBar filters={filters} onFilterChange={setFilters} />

      <SubscriptionTable
        subscriptions={filteredSubscriptions}
        onEdit={handleEditClick}
      />

      <SubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        subscription={editingSub}
        onDelete={handleDelete}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          <Route path="/team-settings" element={
            <PrivateRoute>
              <TeamSettings />
            </PrivateRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
