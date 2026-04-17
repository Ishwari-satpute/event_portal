import { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const FeedbackForm = ({ eventId, eventTitle, onClose }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    comments: '',
    suggestions: '',
    overall_experience: 'excellent'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/feedback', { event_id: eventId, ...formData });
      toast.success('Thank you for your feedback!');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ marginTop: '15px', padding: '20px', border: '1px solid var(--secondary)' }}>
      <h3 style={{ marginBottom: '15px', color: 'var(--text-main)' }}>Feedback for {eventTitle}</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Rating (1-5)</label>
            <input type="number" name="rating" min="1" max="5" value={formData.rating} onChange={handleChange} required />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Overall Experience</label>
            <select name="overall_experience" value={formData.overall_experience} onChange={handleChange}>
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="average">Average</option>
              <option value="poor">Poor</option>
            </select>
          </div>
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Comments</label>
          <textarea name="comments" value={formData.comments} onChange={handleChange} rows="2" />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Suggestions (Optional)</label>
          <textarea name="suggestions" value={formData.suggestions} onChange={handleChange} rows="2" />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>Submit Feedback</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;
