import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import FeedbackForm from '../events/FeedbackForm';

const StudentDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackEventId, setFeedbackEventId] = useState(null);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/registrations/my-registrations');
      setRegistrations(res.data);
    } catch (error) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this registration?')) {
      try {
        await api.delete(`/registrations/${id}`);
        toast.success('Registration cancelled');
        fetchRegistrations();
      } catch (error) {
        toast.error('Cancellation failed');
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="dashboard-section glass-card">
      <h2>My Registered Events</h2>
      {registrations.length === 0 ? (
        <p>You haven't registered for any events yet. <Link to="/events" className="accent">Browse Events</Link></p>
      ) : (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map(reg => (
                <tr key={reg.registration_id}>
                  <td><Link to={`/events/${reg.event_id}`} className="accent">{reg.title}</Link></td>
                  <td>{new Date(reg.date).toLocaleDateString()}</td>
                  <td>{new Date(reg.registration_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${reg.attendance_status === 'attended' ? 'open' : ''}`}>
                      {reg.attendance_status}
                    </span>
                  </td>
                  <td>
                    {reg.status === 'open' && reg.attendance_status === 'registered' && (
                      <button className="btn btn-secondary" style={{padding: '5px 10px', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)', marginRight: '5px'}} onClick={() => handleCancel(reg.registration_id)}>
                        Cancel
                      </button>
                    )}
                    <button className="btn btn-primary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => setFeedbackEventId(reg)}>
                      Leave Feedback
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {feedbackEventId && (
        <FeedbackForm 
          eventId={feedbackEventId.event_id} 
          eventTitle={feedbackEventId.title} 
          onClose={() => setFeedbackEventId(null)} 
        />
      )}
    </div>
  );
};

export default StudentDashboard;
