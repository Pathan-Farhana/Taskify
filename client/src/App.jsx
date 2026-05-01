import { BrowserRouter as Router, Route, Routes, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import ProjectsPage from './pages/ProjectsPage';
import TeamPage from './pages/TeamPage';
import { useContext } from 'react';

const PrivateLayout = ({ children }) => {
  const { user, loading, logout } = useContext(AuthContext);
  if (loading) return <div className="container">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container">
      <header className="navbar">
        <h1>Task Manager</h1>
        <div className="nav-links">
          <NavLink className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')} to="/dashboard">Dashboard</NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')} to="/tasks">Tasks</NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')} to="/projects">Projects</NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')} to="/team">Team</NavLink>
          <button className="button secondary" onClick={logout}>Logout</button>
        </div>
      </header>
      {children}
    </div>
  );
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/dashboard" element={<PrivateLayout><DashboardPage /></PrivateLayout>} />
    <Route path="/tasks" element={<PrivateLayout><TasksPage /></PrivateLayout>} />
    <Route path="/projects" element={<PrivateLayout><ProjectsPage /></PrivateLayout>} />
    <Route path="/team" element={<PrivateLayout><TeamPage /></PrivateLayout>} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
