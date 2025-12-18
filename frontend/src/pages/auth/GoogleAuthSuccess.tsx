import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function GoogleAuthSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthFromGoogle } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const userParam = searchParams.get('user');

    if (token && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam));
        
        // Store in localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Update auth context if method exists
        if (setAuthFromGoogle) {
          setAuthFromGoogle(token, user);
        }

        // Redirect based on role
        const redirectPath = user.role === 'admin' ? '/admin' : 
                            user.role === 'mentor' ? '/mentor' : '/student';
        navigate(redirectPath, { replace: true });
      } catch (error) {
        console.error('Failed to parse user data:', error);
        navigate('/login?error=authentication_failed', { replace: true });
      }
    } else {
      navigate('/login?error=authentication_failed', { replace: true });
    }
  }, [searchParams, navigate, setAuthFromGoogle]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Completing Google Sign In...</p>
      </div>
    </div>
  );
}
