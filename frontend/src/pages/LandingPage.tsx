import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect to appropriate dashboard if already logged in
  useEffect(() => {
    if (user) {
      const redirectPath = user.role === 'admin' ? '/admin' : 
                          user.role === 'mentor' ? '/mentor' : '/student';
      navigate(redirectPath);
    }
  }, [user, navigate]);

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      <div className="text-center max-w-2xl px-4">
        <h1 className="text-6xl font-bold text-primary-600 mb-6">
          Internship LMS
        </h1>
        <p className="text-gray-700 text-xl mb-12">
          A comprehensive Learning Management System designed for internship programs. 
          Manage courses, track progress, and achieve your learning goals.
        </p>
        <div className="space-x-4">
          <Link 
            to="/login" 
            className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium shadow-lg"
          >
            Login
          </Link>
          <Link 
            to="/register" 
            className="inline-block px-8 py-3 border-2 border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition font-medium"
          >
            Register
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-2">📚</div>
            <h3 className="font-semibold text-gray-900 mb-2">Rich Content</h3>
            <p className="text-gray-600 text-sm">Access comprehensive course materials and resources</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-2">📊</div>
            <h3 className="font-semibold text-gray-900 mb-2">Track Progress</h3>
            <p className="text-gray-600 text-sm">Monitor your learning journey with detailed analytics</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-2">🏆</div>
            <h3 className="font-semibold text-gray-900 mb-2">Earn Certificates</h3>
            <p className="text-gray-600 text-sm">Get certified upon course completion</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
