import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import StudentDashboard from '../components/dashboard/StudentDashboard';
import OrganizerDashboard from '../components/dashboard/OrganizerDashboard';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import './Dashboard.css';

const Dashboard = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="loading-spinner">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="dashboard-container animate-fade-in-up">
      <div className="dashboard-header glass-card">
        <div>
          <h1 className="dashboard-title">Welcome, {user.name || user.username}!</h1>
          <p className="dashboard-role">Role: <span className="accent">{user.role.toUpperCase()}</span></p>
        </div>
      </div>
      
      <div className="dashboard-content">
        {user.role === 'student' && <StudentDashboard />}
        {user.role === 'organizer' && <OrganizerDashboard />}
        {user.role === 'admin' && <AdminDashboard />}
      </div>
    </div>
  );
};

export default Dashboard;
