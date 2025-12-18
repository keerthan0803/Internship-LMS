import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { courseAPI, progressAPI } from '../../services/api';
import { Course, CourseProgress } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<CourseProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [coursesRes, progressRes] = await Promise.all([
        courseAPI.getAll(),
        progressAPI.getMyCourses()
      ]);
      
      setCourses(coursesRes.data.data || []);
      setProgress(progressRes.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEnroll = async (courseId: string) => {
    try {
      await progressAPI.enroll(courseId);
      await fetchData(); // Refresh data
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to enroll');
    }
  };
  
  const isEnrolled = (courseId: string) => {
    return progress.some(p => (p.courseId || (p as any).course_id) === courseId);
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user?.fullName}!</p>
          </div>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert type="error" message={error} onClose={() => setError('')} />
        )}
        
        {/* My Courses Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h2>
          {progress.length === 0 ? (
            <Card>
              <p className="text-gray-600 text-center py-8">
                You haven't enrolled in any courses yet. Browse available courses below to get started!
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {progress.map((courseProgress) => {
                const course = courses.find(c => c.id === (courseProgress.courseId || (courseProgress as any).course_id));
                if (!course) return null;
                
                return (
                  <Card key={course.id} hover>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {course.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {course.description}
                    </p>
                    
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{courseProgress.overallProgress || courseProgress.completionPercentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${courseProgress.overallProgress || courseProgress.completionPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <Button fullWidth variant="primary">
                      Continue Learning
                    </Button>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
        
        {/* Available Courses Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Courses</h2>
          {courses.length === 0 ? (
            <Card>
              <p className="text-gray-600 text-center py-8">
                No courses available at the moment. Check back later!
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses
                .filter(course => !isEnrolled(course.id))
                .map((course) => (
                  <Card key={course.id} hover>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {course.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {course.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>Duration: {course.duration || 'Self-paced'}</span>
                    </div>
                    
                    <Button
                      fullWidth
                      variant="primary"
                      onClick={() => handleEnroll(course.id)}
                    >
                      Enroll Now
                    </Button>
                  </Card>
                ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
