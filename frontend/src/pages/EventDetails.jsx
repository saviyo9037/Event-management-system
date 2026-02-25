import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const { user, token, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${id}`);
      const data = await response.json();
      
      if (response.ok) {
        setEvent(data);
      }
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    setRegistering(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ eventId: id })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Successfully registered for the event!');
        setIsRegistered(true);
      } else {
        setMessage(data.message || 'Registration failed');
      }
    } catch (error) {
      setMessage('Network error');
    } finally {
      setRegistering(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        navigate('/events');
      } else {
        const data = await response.json();
        setMessage(data.message || 'Failed to delete event');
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

  if (!event) {
    return (
      <div className="container">
        <div className="text-center">Event not found</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="event-details-card">
        <h1 className="event-details-header">{event.title}</h1>
        
        <div className="event-details-meta">
          <div className="event-details-meta-item">
            <span>📅</span>
            <span>{new Date(event.date).toLocaleDateString()}</span>
          </div>
          <div className="event-details-meta-item">
            <span>📍</span>
            <span>{event.location}</span>
          </div>
          {event.capacity && (
            <div className="event-details-meta-item">
              <span>👥</span>
              <span>Capacity: {event.capacity}</span>
            </div>
          )}
        </div>

        <div className="divider"></div>

        <div className="event-details-description">
          <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>About This Event</h3>
          <p>{event.description}</p>
        </div>

        {message && (
          <div className={`alert ${message.includes('Successfully') ? 'alert-success' : 'alert-error'}`}>
            {message}
          </div>
        )}

        <div className="event-details-actions">
          {!isRegistered && (
            <button
              onClick={handleRegister}
              disabled={registering}
              className="btn btn-primary"
            >
              {registering ? 'Registering...' : 'Register for Event'}
            </button>
          )}

          {isRegistered && (
            <div className="badge badge-success">Registered</div>
          )}

          {isAdmin && (
            <>
              <button
                onClick={() => navigate(`/edit-event/${id}`)}
                className="btn btn-secondary"
              >
                Edit Event
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
              >
                Delete Event
              </button>
            </>
          )}
        </div>

        <div style={{ marginTop: '30px' }}>
          <Link to="/events" className="link">← Back to Events</Link>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
