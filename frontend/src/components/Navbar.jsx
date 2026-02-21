import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-teal-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="text-2xl">🌊</span>
          <span className="text-white">Ripple</span>
        </Link>

        {user && (
          <div className="flex items-center gap-1 sm:gap-3 flex-wrap justify-end">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-teal-500' : 'hover:bg-teal-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/post-request"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/post-request') ? 'bg-teal-500' : 'hover:bg-teal-600'
              }`}
            >
              + Request
            </Link>
            <Link
              to="/leaderboard"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/leaderboard') ? 'bg-teal-500' : 'hover:bg-teal-600'
              }`}
            >
              🏆 Board
            </Link>
            <Link
              to="/profile"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/profile') ? 'bg-teal-500' : 'hover:bg-teal-600'
              }`}
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.name} className="w-7 h-7 rounded-full object-cover inline-block border-2 border-white" />
              ) : (
                <span className="w-7 h-7 rounded-full bg-teal-400 inline-flex items-center justify-center text-sm font-bold border-2 border-white">
                  {user.name?.[0]?.toUpperCase()}
                </span>
              )}
            </Link>
            {user.payItForwardPending && (
              <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                ⚡ Pay It Forward!
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-teal-800 hover:bg-teal-900 transition-colors"
            >
              Logout
            </button>
          </div>
        )}

        {!user && (
          <div className="flex gap-2">
            <Link to="/login" className="px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-teal-600 transition-colors">
              Login
            </Link>
            <Link to="/register" className="px-4 py-1.5 rounded-lg text-sm font-medium bg-orange-500 hover:bg-orange-600 transition-colors">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
