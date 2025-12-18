import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chapterAPI, progressAPI, courseAPI } from '../../services/api';
import { Chapter, Course } from '../../types';
import { FiCheckCircle, FiCircle, FiArrowLeft } from 'react-icons/fi';

export default function CourseView() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [completedChapters, setCompletedChapters] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      const [courseData, chaptersData, progressData] = await Promise.all([
        courseAPI.getCourseById(courseId!),
        chapterAPI.getCourseChapters(courseId!),
        progressAPI.getCourseProgress(courseId!)
      ]);

      setCourse(courseData.data.data);
      setChapters(chaptersData.data.data || []);
      const progressInfo = progressData.data.data;
      setCompletedChapters(new Set((progressInfo?.completed_chapters || []).map((c: any) => c.chapter_id)));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load course');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkComplete = async (chapterId: string) => {
    try {
      await progressAPI.markChapterComplete({ chapterId });
      setCompletedChapters(prev => new Set([...prev, chapterId]));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to mark chapter as complete');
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

  if (error || !course) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">{error || 'Course not found'}</p>
        <button
          onClick={() => navigate('/student')}
          className="mt-2 text-primary-600 hover:text-primary-700"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const completionPercentage = chapters.length > 0 
    ? Math.round((completedChapters.size / chapters.length) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/student')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <FiArrowLeft />
        Back to Dashboard
      </button>

      {/* Course Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
        <p className="text-gray-600 mt-2">{course.description}</p>
        
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-gray-900">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {completedChapters.size} of {chapters.length} chapters completed
          </p>
        </div>
      </div>

      {/* Chapters List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Course Content</h2>
        </div>

        {chapters.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-600">
            No chapters available yet
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {chapters.map((chapter) => {
              const isCompleted = completedChapters.has(chapter.id);
              return (
                <div
                  key={chapter.id}
                  className={`px-6 py-4 ${isCompleted ? 'bg-green-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        {isCompleted ? (
                          <FiCheckCircle className="text-xl text-green-600" />
                        ) : (
                          <FiCircle className="text-xl text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">Chapter {chapter.sequence_number || chapter.sequenceOrder}</span>
                          {isCompleted && (
                            <span className="px-2 py-1 text-xs bg-green-600 text-white rounded">
                              Completed
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mt-1">
                          {chapter.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {chapter.content}
                        </p>
                      </div>
                    </div>
                    {!isCompleted && (
                      <button
                        onClick={() => handleMarkComplete(chapter.id)}
                        className="ml-4 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm"
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
