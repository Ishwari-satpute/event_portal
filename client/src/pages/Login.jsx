import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '', isAdmin: false });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(formData.email, formData.password, formData.isAdmin);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-container animate-fade-in-up">
      <motion.div 
        className="auth-card glass-card"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Login to access your dashboard</p>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address / Username</label>
            <input 
              type={formData.isAdmin ? 'text' : 'email'} 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              placeholder={formData.isAdmin ? "Enter admin username" : "Enter your email"}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              required 
              placeholder="Enter your password"
            />
          </div>
          <div className="form-group checkbox-group">
            <label>
              <input 
                type="checkbox" 
                name="isAdmin" 
                checked={formData.isAdmin} 
                onChange={handleChange} 
              />
              Login as Administrator
            </label>
          </div>
          
          <div style={{ textAlign: 'right', marginTop: '-10px', marginBottom: '10px' }}>
            <Link to="/forgot-password" style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>Forgot Password?</Link>
          </div>

          <button type="submit" className="btn btn-primary full-width">Login</button>
        </form>
        
        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register">Sign up</Link></p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
