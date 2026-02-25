import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">Event Management</Link>
        <div className="navbar-links">
          {user ? (
            <span>Welcome, {user.name}</span>
          ) : null}
          <Link to="/events">Events</Link>
          {user ? (
            <Link to="/my-registrations">My Registrations</Link>
          ) : null}
          {isAdmin && (
            <Link to="/create-event">Create Event</Link>
          )}
          {user ? (
            <button 
              onClick={handleLogout}
              className="btn btn-danger"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
