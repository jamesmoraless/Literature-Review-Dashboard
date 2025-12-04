import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StudyList from './pages/StudyList';
import StudyDetail from './pages/StudyDetail';
import ReviewMode from './pages/ReviewMode';

function App() {
  return (
    <Router>
      <StudyProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/studies" element={<StudyList />} />
            <Route path="/study/:id" element={<StudyDetail />} />
            <Route path="/review" element={<ReviewMode />} />
          </Routes>
        </Layout>
      </StudyProvider>
    </Router>
  );
}

export default App
