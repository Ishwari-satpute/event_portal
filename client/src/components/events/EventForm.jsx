import { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const EventForm = ({ onEventCreated, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'fest', date: '', time: '', venue: '', capacity: '', banner_url: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', formData);
      toast.success('Event created successfully!');
      onEventCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    }
  };

  return (
    <div className="glass-card" style={{ marginBottom: '30px' }}>
      <h3 style={{ marginBottom: '20px', color: 'var(--text-main)' }}>Create New Event</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Event Title</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Category</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="fest">Fest</option>
              <option value="seminar">Seminar</option>
              <option value="competition">Competition</option>
              <option value="workshop">Workshop</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Description</label>
          <textarea name="description" value={formData.description} onChange={handleChange} rows="3" required />
        </div>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Date</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} required />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Time</label>
            <input type="time" name="time" value={formData.time} onChange={handleChange} required />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Venue</label>
            <input type="text" name="venue" value={formData.venue} onChange={handleChange} required />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Capacity</label>
            <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} required />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Banner Image URL (Optional)</label>
          <input type="url" name="banner_url" value={formData.banner_url} onChange={handleChange} placeholder="https://..." />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" className="btn btn-primary">Create Event</button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
