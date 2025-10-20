import React, { useState, useEffect } from 'react';
import { X, Plus, BookOpen, Calendar, Award, GraduationCap } from 'lucide-react';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [mySchedule, setMySchedule] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await window.fs.readFile('rit_courses.json', { encoding: 'utf8' });
        const jsonData = JSON.parse(data);
        setCourses(jsonData.courses);
        setFilteredCourses(jsonData.courses);
        
        const uniqueDepts = [...new Set(jsonData.courses.map(c => c.department))].sort();
        setDepartments(uniqueDepts);
      } catch (error) {
        console.error('Error loading courses:', error);
      }
    };
    
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedDepartment === 'All') {
      setFilteredCourses(courses);
    } else {
      setFilteredCourses(courses.filter(c => c.department === selectedDepartment));
    }
  }, [selectedDepartment, courses]);

  const addToSchedule = (course) => {
    if (!mySchedule.find(c => c.id === course.id)) {
      setMySchedule([...mySchedule, course]);
    }
  };

  const removeFromSchedule = (courseId) => {
    setMySchedule(mySchedule.filter(c => c.id !== courseId));
  };

  const totalCredits = mySchedule.reduce((sum, course) => sum + course.credits, 0);

  const getPrerequisiteNames = (prereqCodes) => {
    return prereqCodes.map(code => {
      const course = courses.find(c => c.courseCode === code);
      return course ? `${course.courseCode}: ${course.title}` : code;
    }).join(', ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <GraduationCap className="w-10 h-10 text-orange-600" />
            <h1 className="text-4xl font-bold text-gray-800">RIT Course Catalog</h1>
          </div>
          <p className="text-gray-600">Browse and build your schedule</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-orange-600" />
                Filter by Department
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedDepartment('All')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedDepartment === 'All'
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Departments
                </button>
                {departments.map(dept => (
                  <button
                    key={dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      selectedDepartment === dept
                        ? 'bg-orange-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">
                Available Courses ({filteredCourses.length})
              </h2>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredCourses.map(course => (
                  <div
                    key={course.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedCourse(course)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">
                          {course.courseCode}
                        </h3>
                        <p className="text-gray-700 font-medium">{course.title}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToSchedule(course);
                        }}
                        className="ml-4 bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-lg transition-colors"
                        disabled={mySchedule.find(c => c.id === course.id)}
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        {course.credits} credits
                      </span>
                      <span>{course.department}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                My Schedule
              </h2>
              
              {mySchedule.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No courses added yet. Click the + button to add courses.
                </p>
              ) : (
                <>
                  <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto">
                    {mySchedule.map(course => (
                      <div
                        key={course.id}
                        className="bg-orange-50 border border-orange-200 rounded-lg p-3"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-800">
                              {course.courseCode}
                            </h4>
                            <p className="text-sm text-gray-700">{course.title}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {course.credits} credits
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromSchedule(course.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total Credits:</span>
                      <span className="text-orange-600">{totalCredits}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {selectedCourse && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      {selectedCourse.courseCode}
                    </h2>
                    <h3 className="text-xl text-gray-700">{selectedCourse.title}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4 text-sm">
                    <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full font-medium">
                      {selectedCourse.credits} Credits
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                      {selectedCourse.department}
                    </span>
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full font-medium">
                      Level {selectedCourse.level}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Description</h4>
                    <p className="text-gray-700">{selectedCourse.description}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Prerequisites</h4>
                    {selectedCourse.prerequisites.length === 0 ? (
                      <p className="text-gray-600">None</p>
                    ) : (
                      <p className="text-gray-700">
                        {getPrerequisiteNames(selectedCourse.prerequisites)}
                      </p>
                    )}
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Terms Offered</h4>
                    <div className="flex gap-2">
                      {selectedCourse.terms.map(term => (
                        <span
                          key={term}
                          className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      addToSchedule(selectedCourse);
                      setSelectedCourse(null);
                    }}
                    disabled={mySchedule.find(c => c.id === selectedCourse.id)}
                    className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                      mySchedule.find(c => c.id === selectedCourse.id)
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 text-white'
                    }`}
                  >
                    {mySchedule.find(c => c.id === selectedCourse.id)
                      ? 'Already in Schedule'
                      : 'Add to My Schedule'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCatalog;
