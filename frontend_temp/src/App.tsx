import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './components/pages/Dashboard';
import Categories from './components/pages/Categories';
import Language from './components/pages/Language';
import Course from './components/pages/Course';
import CourseCreate from './components/pages/CourseCreate';
import CourseEdit from './components/pages/CourseEdit';
import CoursePreview from './components/pages/CoursePreview';
import Episodes from './components/pages/Episodes';
import EpisodeUpload from './components/pages/EpisodeUpload';
import EpisodeEdit from './components/pages/EpisodeEdit';
import InteractiveQuiz from './components/pages/InteractiveQuiz';
import InteractiveQuizzes from './components/pages/InteractiveQuizzes';
import AssessmentQuiz from './components/pages/AssessmentQuiz';
import ReportsAnalytics from './components/pages/ReportsAnalytics';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
    return (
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
                        <Route path="episodes" element={<Episodes />} />
                        <Route path="episodes/upload" element={<EpisodeUpload />} />
                        <Route path="episodes/edit/:id" element={<EpisodeEdit />} />
                        <Route path="interactive-quiz" element={<InteractiveQuiz />} />
                        <Route path="interactive-quizzes" element={<InteractiveQuizzes />} />
                        <Route path="assessment-quiz" element={<AssessmentQuiz />} />
                        <Route path="reports/analytics" element={<ReportsAnalytics />} />
                    </Route>
                </Routes>
            </Router>
        </ErrorBoundary>
    );
}

export default App
