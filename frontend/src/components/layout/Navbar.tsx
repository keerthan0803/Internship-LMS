import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiLogOut, FiUser, FiBook, FiUsers, FiAward, FiSettings } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin', label: 'Dashboard', icon: FiUser },
          { to: '/admin/users', label: 'Users', icon: FiUsers },
          { to: '/admin/mentors', label: 'Approve Mentors', icon: FiAward },
        ];
      case 'mentor':
        return [
          { to: '/mentor', label: 'Dashboard', icon: FiBook },
          { to: '/mentor/courses', label: 'My Courses', icon: FiBook },
          { to: '/mentor/create-course', label: 'Create Course', icon: FiSettings },
        ];
      case 'student':
        return [
          { to: '/student', label: 'Dashboard', icon: FiBook },
          { to: '/student/progress', label: 'My Progress', icon: FiAward },
          { to: '/student/certificates', label: 'Certificates', icon: FiAward },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold text-primary-600">
              Internship LMS
            </Link>
            
            {user && (
              <div className="ml-10 flex items-baseline space-x-4">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1"
                    >
                      <Icon className="text-sm" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user.fullName}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md"
              >
                <FiLogOut />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
