import { useState, useEffect } from 'react';
import api from '../../services/api';
import EventForm from '../events/EventForm';
import FeedbackViewer from '../events/FeedbackViewer';
import AttendanceManager from '../events/AttendanceManager';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewFeedbackEvent, setViewFeedbackEvent] = useState(null);
  const [viewAttendanceEvent, setViewAttendanceEvent] = useState(null);

  const fetchStatsAndEvents = async () => {
    try {
      const statsRes = await api.get('/admin/dashboard');
      setStats(statsRes.data);
      const eventsRes = await api.get('/events');
      setEvents(eventsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatsAndEvents();
  }, []);

  if (!stats) return <div>Loading stats...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: 'var(--text-main)' }}>System Overview</h2>
        {!showForm && <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Create Event</button>}
      </div>

      {showForm && <EventForm onEventCreated={() => { setShowForm(false); fetchStatsAndEvents(); }} onCancel={() => setShowForm(false)} />}

      <div className="admin-stats-grid">
        <div className="stat-card glass-card hover-lift" style={{textAlign: 'center'}}>
          <h3 style={{fontSize: '3rem', color: 'var(--primary)', marginBottom: '10px'}}>{stats.totalEvents}</h3>
          <p>Total Events</p>
        </div>
        <div className="stat-card glass-card hover-lift" style={{textAlign: 'center'}}>
          <h3 style={{fontSize: '3rem', color: 'var(--secondary)', marginBottom: '10px'}}>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card glass-card hover-lift" style={{textAlign: 'center'}}>
          <h3 style={{fontSize: '3rem', color: 'var(--success)', marginBottom: '10px'}}>{stats.totalRegistrations}</h3>
          <p>Total Registrations</p>
        </div>
      </div>

      <div className="dashboard-section glass-card" style={{ marginTop: '30px', padding: '0px' }}>
        <h2 style={{ color: 'var(--text-main)', marginBottom: '15px', padding: '20px' }}>All Events</h2>
        
        {viewFeedbackEvent && (
          <FeedbackViewer 
            eventId={viewFeedbackEvent.id} 
            eventTitle={viewFeedbackEvent.title} 
            onClose={() => setViewFeedbackEvent(null)} 
          />
        )}
        
        {viewAttendanceEvent && (
          <AttendanceManager 
            eventId={viewAttendanceEvent.id} 
            eventTitle={viewAttendanceEvent.title} 
            onClose={() => setViewAttendanceEvent(null)} 
          />
        )}

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id}>
                  <td>{ev.title}</td>
                  <td>{new Date(ev.date).toLocaleDateString()}</td>
                  <td>{ev.registered_count} / {ev.capacity}</td>
                  <td>{ev.status}</td>
                  <td style={{ display: 'flex', gap: '5px' }}>
                    <button className="btn btn-secondary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => {setViewFeedbackEvent(ev); setViewAttendanceEvent(null);}}>
                      Feedback
                    </button>
                    <button className="btn btn-primary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => {setViewAttendanceEvent(ev); setViewFeedbackEvent(null);}}>
                      Attendance
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
