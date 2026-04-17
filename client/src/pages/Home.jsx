import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container animate-fade-in-up">
      <section className="hero">
        <motion.div 
          className="hero-content glass-card"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="hero-title">Experience <span className="accent">Extraordinary</span> Campus Events</h1>
          <p className="hero-subtitle">Discover, register, and engage with the most vibrant college festivals, seminars, and workshops in one seamless platform.</p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn-primary btn-large">Explore Events</Link>
            <Link to="/register" className="btn btn-secondary btn-large">Join the Community</Link>
          </div>
        </motion.div>
        
        <div className="hero-stats">
          <div className="stat-card hover-lift">
            <h3 className="stat-number">50+</h3>
            <p className="stat-label">Upcoming Events</p>
          </div>
          <div className="stat-card hover-lift">
            <h3 className="stat-number">10k+</h3>
            <p className="stat-label">Active Students</p>
          </div>
          <div className="stat-card hover-lift">
            <h3 className="stat-number">120</h3>
            <p className="stat-label">Colleges Connected</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
