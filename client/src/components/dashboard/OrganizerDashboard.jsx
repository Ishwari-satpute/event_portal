import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import EventForm from '../events/EventForm';
import FeedbackViewer from '../events/FeedbackViewer';
import AttendanceManager from '../events/AttendanceManager';

const OrganizerDashboard = () => {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewFeedbackEvent, setViewFeedbackEvent] = useState(null);
  const [viewAttendanceEvent, setViewAttendanceEvent] = useState(null);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data);
    } catch (error) {
      toast.error('Failed to load events');
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.get(`/events/${id}/attendance-report`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      toast.error('Download failed');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: 'var(--text-main)' }}>Manage Events</h2>
        {!showForm && <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Create Event</button>}
      </div>

      {showForm && <EventForm onEventCreated={() => { setShowForm(false); fetchMyEvents(); }} onCancel={() => setShowForm(false)} />}

      <div className="dashboard-section glass-card">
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
                  <button className="btn btn-secondary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => handleDownload(ev.id)}>
                    Report
                  </button>
                  <button className="btn btn-primary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => {setViewAttendanceEvent(ev); setViewFeedbackEvent(null);}}>
                    Attendance
                  </button>
                  <button className="btn btn-secondary" style={{padding: '5px 10px', fontSize: '0.8rem'}} onClick={() => {setViewFeedbackEvent(ev); setViewAttendanceEvent(null);}}>
                    Feedback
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

export default OrganizerDashboard;
