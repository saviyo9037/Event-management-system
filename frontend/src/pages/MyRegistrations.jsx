import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MyRegistrations = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchRegistrations();
  }, [user]);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/registrations/my-registrations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setRegistrations(data.registrations);
      } else {
        setMessage(data.message || 'Failed to fetch registrations');
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
      setMessage('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (eventId) => {
    if (!window.confirm('Are you sure you want to cancel your registration?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/registrations/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Registration cancelled successfully');
        setRegistrations(registrations.filter(reg => reg.eventId?._id !== eventId));
      } else {
        setMessage(data.message || 'Failed to cancel registration');
      }
    } catch (error) {
      setMessage('Network error');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-header">My Registrations</h1>

      {message && (
        <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      {registrations.length === 0 ? (
        <div className="empty-state">
          <p>You haven't registered for any events yet.</p>
          <Link to="/events">
            Browse Events
          </Link>
        </div>
      ) : (
        <div>
          {registrations.map((registration) => (
            <div key={registration._id} className="registration-item">
              <div className="registration-header">
                <div className="registration-info">
                  <h2 className="event-title">
                    {registration.eventId?.title || 'Event'}
                  </h2>
                  <div className="event-info">
                    <p>Date: {registration.eventId?.date ? new Date(registration.eventId.date).toLocaleDateString() : 'N/A'}</p>
                    <p>Location: {registration.eventId?.location || 'N/A'}</p>
                  </div>
                  <div className="text-muted">
                    <p>Registered on: {new Date(registration.registeredAt).toLocaleDateString()}</p>
                    <p className="text-success">Status: {registration.status || 'Confirmed'}</p>
                  </div>
                </div>
                <div className="registration-actions">
                  <Link
                    to={`/events/${registration.eventId?._id}`}
                    className="btn btn-primary"
                  >
                    View Event
                  </Link>
                  <button
                    onClick={() => handleCancel(registration.eventId?._id)}
                    className="btn btn-danger"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
