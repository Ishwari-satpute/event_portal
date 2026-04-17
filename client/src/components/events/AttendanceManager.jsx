import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AttendanceManager = ({ eventId, eventTitle, onClose }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get(`/events/${eventId}/registrations`);
      setRegistrations(res.data);
    } catch (error) {
      console.error('Failed to fetch registrations', error);
      toast.error('Failed to load attendees');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (regId, status) => {
    try {
      await api.put(`/registrations/${regId}/attendance`, { status });
      setRegistrations(registrations.map(r => r.id === regId ? { ...r, attendance_status: status } : r));
      toast.success('Attendance updated');
    } catch (error) {
      toast.error('Failed to update attendance');
    }
  };

  return (
    <div className="glass-card" style={{ marginTop: '15px', padding: '20px', border: '1px solid var(--secondary)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ color: 'var(--text-main)', margin: 0 }}>Attendance: {eventTitle}</h3>
        <button className="btn btn-secondary" onClick={onClose} style={{ padding: '5px 10px', fontSize: '0.8rem' }}>Close</button>
      </div>

      {loading ? (
        <p>Loading attendees...</p>
      ) : registrations.length === 0 ? (
        <p>No students have registered for this event yet.</p>
      ) : (
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>College / Dept</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map(reg => (
                <tr key={reg.id}>
                  <td>
                    <div><strong>{reg.name}</strong></div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{reg.email}</div>
                  </td>
                  <td>{reg.college || 'N/A'} <br/><span style={{fontSize: '0.85rem'}}>{reg.department || 'N/A'}</span></td>
                  <td>
                    <span className={`status-badge ${reg.attendance_status === 'attended' ? 'open' : reg.attendance_status === 'absent' ? 'cancelled' : ''}`}>
                      {reg.attendance_status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '5px' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '4px 8px', fontSize: '0.75rem', opacity: reg.attendance_status === 'attended' ? 0.5 : 1 }}
                      onClick={() => handleMarkAttendance(reg.id, 'attended')}
                      disabled={reg.attendance_status === 'attended'}
                    >
                      Present
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)', opacity: reg.attendance_status === 'absent' ? 0.5 : 1 }}
                      onClick={() => handleMarkAttendance(reg.id, 'absent')}
                      disabled={reg.attendance_status === 'absent'}
                    >
                      Absent
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceManager;
