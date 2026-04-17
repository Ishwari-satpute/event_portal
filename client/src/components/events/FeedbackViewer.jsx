import { useState, useEffect } from 'react';
import api from '../../services/api';

const FeedbackViewer = ({ eventId, eventTitle, onClose }) => {
  const [feedback, setFeedback] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [feedbackRes, summaryRes] = await Promise.all([
          api.get(`/feedback/event/${eventId}`),
          api.get(`/feedback/event/${eventId}/summary`)
        ]);
        setFeedback(feedbackRes.data);
        setSummary(summaryRes.data);
      } catch (error) {
        console.error('Failed to fetch feedback', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventId]);

  return (
    <div className="glass-card" style={{ marginTop: '15px', padding: '20px', border: '1px solid var(--secondary)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ color: 'var(--text-main)', margin: 0 }}>Feedback: {eventTitle}</h3>
        <button className="btn btn-secondary" onClick={onClose} style={{ padding: '5px 10px', fontSize: '0.8rem' }}>Close</button>
      </div>

      {loading ? (
        <p>Loading feedback...</p>
      ) : (
        <div>
          {summary && (
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px' }}>
              <div><strong>Avg Rating:</strong> {parseFloat(summary.average_rating || 0).toFixed(1)} / 5</div>
              <div><strong>Total Responses:</strong> {summary.total_responses}</div>
            </div>
          )}

          {feedback.length === 0 ? (
            <p>No feedback received yet for this event.</p>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {feedback.map((item, idx) => (
                <div key={idx} style={{ padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{item.user_name}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{new Date(item.submitted_at).toLocaleDateString()}</span>
                  </div>
                  <div style={{ color: 'var(--warning)', marginBottom: '5px' }}>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</div>
                  <p style={{ margin: '5px 0' }}>{item.comments}</p>
                  {item.suggestions && <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Suggestion: {item.suggestions}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeedbackViewer;
