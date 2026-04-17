import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaArrowLeft } from 'react-icons/fa';
import './EventDetail.css';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data);
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please login to register for this event');
      navigate('/login');
      return;
    }
    
    try {
      await api.post('/registrations', { event_id: id });
      toast.success('🎉 Successfully registered! Confirmation sent to your email.');
      fetchEventDetails(); // Refresh capacity
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  if (loading) return <div className="loading-spinner">Loading...</div>;
  if (!event) return null;

  const isFull = event.registered_count >= event.capacity;
  const progressPercent = (event.registered_count / event.capacity) * 100;

  return (
    <div className="event-detail-container animate-fade-in-up">
      <button className="btn btn-secondary back-btn" onClick={() => navigate('/events')}>
        <FaArrowLeft /> Back to Events
      </button>

      <div className="detail-card glass-card">
        <div className="detail-banner" style={{ backgroundImage: `url(${event.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'})` }}>
          <span className={`status-badge ${event.status}`}>{event.status.toUpperCase()}</span>
        </div>
        
        <div className="detail-content">
          <div className="detail-header">
            <div>
              <h1 className="detail-title">{event.title}</h1>
              <span className="category-tag">{event.category.toUpperCase()}</span>
            </div>
            
            <div className="register-action">
              {event.status === 'open' && !isFull ? (
                <button className="btn btn-primary btn-large" onClick={handleRegister}>
                  Register Now
                </button>
              ) : (
                <div className="closed-badge">
                  Registration Closed
                </div>
              )}
            </div>
          </div>

          <div className="info-grid">
            <div className="info-item">
              <FaCalendarAlt className="info-icon" />
              <div>
                <h4>Date & Time</h4>
                <p>{new Date(event.date).toLocaleDateString()} at {event.time}</p>
              </div>
            </div>
            <div className="info-item">
              <FaMapMarkerAlt className="info-icon" />
              <div>
                <h4>Venue</h4>
                <p>{event.venue}</p>
              </div>
            </div>
            <div className="info-item">
              <FaUsers className="info-icon" />
              <div style={{ width: '100%' }}>
                <h4>Capacity</h4>
                <p>{event.registered_count} / {event.capacity} registered</p>
                <div className="progress-bar-bg" style={{ marginTop: '8px' }}>
                  <motion.div 
                    className="progress-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1 }}
                    style={{ backgroundColor: isFull ? 'var(--danger)' : 'var(--success)' }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="description-section">
            <h3>About this Event</h3>
            <p className="description-text">{event.description || 'No description provided.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
