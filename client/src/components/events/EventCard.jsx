import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaMapMarkerAlt, FaUsers } from 'react-icons/fa';
import './EventCard.css';

const EventCard = ({ event }) => {
  const isFull = event.registered_count >= event.capacity;
  const progressPercent = (event.registered_count / event.capacity) * 100;
  
  let progressColor = 'var(--success)';
  if (progressPercent > 70) progressColor = 'var(--warning)';
  if (progressPercent >= 100) progressColor = 'var(--danger)';

  return (
    <motion.div 
      className="event-card glass-card hover-lift"
      whileHover={{ y: -8 }}
    >
      <div className="event-banner" style={{ backgroundImage: `url(${event.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'})` }}>
        <span className={`status-badge ${event.status}`}>{event.status.toUpperCase()}</span>
      </div>
      <div className="event-content">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-category">{event.category.toUpperCase()}</p>
        
        <div className="event-details">
          <div className="detail-item">
            <FaCalendarAlt /> <span>{new Date(event.date).toLocaleDateString()} @ {event.time}</span>
          </div>
          <div className="detail-item">
            <FaMapMarkerAlt /> <span>{event.venue}</span>
          </div>
        </div>

        <div className="capacity-section">
          <div className="capacity-header">
            <span style={{display: 'flex', alignItems: 'center', gap: '5px'}}><FaUsers /> Capacity</span>
            <span>{event.registered_count} / {event.capacity}</span>
          </div>
          <div className="progress-bar-bg">
            <motion.div 
              className="progress-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              style={{ backgroundColor: progressColor }}
            />
          </div>
        </div>
        
        <Link to={`/events/${event.id}`} className="btn btn-primary full-width" style={{marginTop: '15px'}}>
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

export default EventCard;
