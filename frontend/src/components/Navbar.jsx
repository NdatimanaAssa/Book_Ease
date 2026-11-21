import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard, BookOpen, ChevronDown, Hotel } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navBase = isHome && !scrolled
    ? 'bg-transparent text-white'
    : 'bg-white text-navy-900 shadow-nav';

  const linkClass = isHome && !scrolled
    ? 'text-white hover:text-gold-400'
    : 'text-gray-700 hover:text-navy-900';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${navBase}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center group-hover:bg-gold-400 transition-colors">
              <Hotel size={18} className="text-white" />
            </div>
            <span className={`text-xl font-display font-bold tracking-tight transition-colors ${isHome && !scrolled ? 'text-white' : 'text-navy-900'}`}>
              BookEase
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/hotels" className={`font-medium transition-colors ${linkClass}`}>Hotels</Link>
            {isAuthenticated && (
              <Link to="/my-bookings" className={`font-medium transition-colors ${linkClass}`}>My Bookings</Link>
            )}
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                    isHome && !scrolled
                      ? 'text-white hover:bg-white/10'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="w-7 h-7 bg-navy-900 rounded-full flex items-center justify-center">
                    <User size={14} className="text-white" />
                  </div>
                  <span>{user?.firstName}</span>
                  <ChevronDown size={14} className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1 animate-slide-down">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="text-sm font-semibold text-navy-900 truncate">{user?.email}</p>
                    </div>
                    {isAdmin && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-navy-900 transition-colors">
                        <LayoutDashboard size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <Link to="/my-bookings" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-navy-900 transition-colors">
                      <BookOpen size={15} /> My Bookings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-4 py-2 rounded-xl font-medium transition-all ${
                    isHome && !scrolled ? 'text-white hover:bg-white/10' : 'text-navy-900 hover:bg-gray-100'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 bg-gold-500 text-white font-semibold rounded-xl hover:bg-gold-600 transition-all shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen
              ? <X size={22} className={isHome && !scrolled ? 'text-white' : 'text-navy-900'} />
              : <Menu size={22} className={isHome && !scrolled ? 'text-white' : 'text-navy-900'} />
            }
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-slide-down">
          <div className="px-4 py-4 flex flex-col gap-2">
            <Link to="/hotels" className="py-2.5 font-medium text-gray-700 hover:text-navy-900 border-b border-gray-100">Hotels</Link>
            {isAuthenticated && (
              <Link to="/my-bookings" className="py-2.5 font-medium text-gray-700 hover:text-navy-900 border-b border-gray-100">My Bookings</Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="py-2.5 font-medium text-gray-700 hover:text-navy-900 border-b border-gray-100">Admin Dashboard</Link>
            )}
            {isAuthenticated ? (
              <button onClick={handleLogout} className="py-2.5 font-medium text-red-600 text-left">Sign Out</button>
            ) : (
              <>
                <Link to="/login" className="py-2.5 font-medium text-gray-700">Sign In</Link>
                <Link to="/register" className="btn-primary text-center mt-2">Sign Up Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
