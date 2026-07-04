import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import './styles/windows.css';
import Dashboard from './components/pages/Dashboard';
import Categories from './components/pages/Categories';
import Language from './components/pages/Language';
import Course from './components/pages/Course';
import CourseCreate from './components/pages/CourseCreate';
import CourseEdit from './components/pages/CourseEdit';
import CoursePreview from './components/pages/CoursePreview';
import InteractiveQuiz from './components/pages/InteractiveQuiz';
import InteractiveQuizzes from './components/pages/InteractiveQuizzes';
import AssessmentQuiz from './components/pages/AssessmentQuiz';
import AssessmentCreate from './components/pages/AssessmentCreate';
import ReportsAnalytics from './components/pages/ReportsAnalytics';
import LiveClasses from './components/pages/LiveClasses';
import LiveClass from './components/pages/LiveClass';
import Episodes from './components/pages/Episodes';
import ErrorBoundary from './components/ErrorBoundary';
import LocalVideo from './components/pages/LocalVideo';

function App() {
    return (
        <ThemeProvider>
            <ErrorBoundary>
                <Router>
                    <Routes>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="categories" element={<Categories />} />
                            <Route path="language" element={<ErrorBoundary><Language /></ErrorBoundary>} />
                            <Route path="course" element={<Course />} />
                            <Route path="course/create" element={<CourseCreate />} />
                            <Route path="course/edit/:id" element={<CourseEdit />} />
                            <Route path="course/preview/:id" element={<CoursePreview />} />
                            <Route path="interactive-quiz" element={<InteractiveQuiz />} />
                            <Route path="interactive-quizzes" element={<InteractiveQuizzes />} />
                            <Route path="assessment-quiz" element={<AssessmentQuiz />} />
                            <Route path="assessment-quiz/create" element={<AssessmentCreate />} />
                            <Route path="reports/analytics" element={<ReportsAnalytics />} />
                            <Route path="live-classes" element={<LiveClasses />} />
                            <Route path="live-class/:id" element={<LiveClass />} />
                            <Route path="episodes" element={<Episodes />} />
                            <Route path="local-video" element={<LocalVideo />} />
                        </Route>
                    </Routes>
                </Router>
            </ErrorBoundary>
        </ThemeProvider>
    );
}

export default App
