import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignmentAPI } from '../../services/api';
import { Assignment } from '../../types';
import { FiBook, FiClock, FiAward } from 'react-icons/fi';

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const response = await assignmentAPI.getMyAssignments();
      setAssignments(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-full">
              <FiBook className="text-2xl text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Assigned Courses</p>
              <p className="text-2xl font-semibold text-gray-900">{assignments.length}</p>
            </div>
          </div>
        </div>

        <Link to="/student/progress" className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <FiClock className="text-2xl text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">View Progress</p>
              <p className="text-lg font-semibold text-gray-900">Track Learning</p>
            </div>
          </div>
        </Link>

        <Link to="/student/certificates" className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <FiAward className="text-2xl text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Certificates</p>
              <p className="text-lg font-semibold text-gray-900">View & Download</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Assigned Courses */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">My Courses</h2>
        </div>
        
        {assignments.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <FiBook className="text-4xl text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">No courses assigned yet</p>
            <p className="text-sm text-gray-500 mt-1">Your mentor will assign courses to you</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {assignments.map((assignment) => (
              <div key={assignment.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {assignment.course_title || assignment.courseTitle}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {assignment.course_description || ''}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>Assigned: {new Date(assignment.assigned_at || assignment.assignedAt).toLocaleDateString()}</span>
                      <span>Mentor: {assignment.mentor_name || assignment.mentorName}</span>
                    </div>
                  </div>
                  <Link
                    to={`/student/course/${assignment.course_id || assignment.courseId}`}
                    className="ml-4 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
