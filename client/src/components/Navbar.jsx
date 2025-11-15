import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { Home, Trophy, History, Moon, Sun, LogOut, Sword } from 'lucide-react';

function Navbar() {
  const { user, logout } = useUser();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const navItems = [
    { path: '/lobby', icon: Home, label: 'Lobby' },
    { path: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { path: '/history', icon: History, label: 'History' }
  ];

  return (
    <nav className="backdrop-blur-xl bg-white/10 border border-white/10 shadow-lg mx-4 mt-4 p-4 rounded-2xl sticky top-4 z-50 animate-slide-up transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link to="/lobby" className="flex items-center gap-2 group select-none">
          <Sword className="w-8 h-8 text-primary drop-shadow-glow group-hover:rotate-12 transition-transform duration-300" />
          <span className="text-2xl font-extrabold text-white tracking-wide">
            CodeClash
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-1 md:gap-3">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300
                ${isActive 
                  ? 'bg-primary text-white shadow-lg scale-[1.05] drop-shadow-glow'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden md:inline text-sm font-semibold">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">

          {/* User Display */}
          <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur rounded-lg border border-white/10 shadow-sm">
            <span className="text-2xl">{user?.avatar || '👤'}</span>
            <div>
              <p className="text-white font-semibold text-sm">{user?.username}</p>
              <p className="text-indigo-200 text-xs">⭐ {user?.rating || 1200}</p>
            </div>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition border border-white/10"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-300" /> : <Moon className="w-5 h-5 text-indigo-300" />}
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-300 hover:text-red-100 transition border border-red-400/20"
          >
            <LogOut className="w-5 h-5" />
          </button>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
