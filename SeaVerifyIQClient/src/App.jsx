import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';

import Register from './pages/Register';
import Login from './pages/Login';
import PageNotFound from './pages/PageNotFound';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import Candidates from './pages/admin/Candidates';
import DocReview from './pages/admin/DocReview';
import Schedule from './pages/admin/Schedule';
import Recordings from './pages/admin/Recordings';
import IssuedLetters from './pages/admin/IssuedLetters';

// Seafarer Pages
import SeafarerDashboard from './pages/seafarer/Dashboard';
import Documents from './pages/seafarer/Documents';
import BookAssessment from './pages/seafarer/BookAssessment';
import JoinAssessment from './pages/seafarer/JoinAssessment';
import MyDocumentsStatus from './pages/seafarer/MyDocumentsStatus';
import TakeMockTest from './pages/seafarer/TakeMockTest';
import PaymentSuccess from './pages/seafarer/PaymentSuccess';
import PaymentFailed from './pages/seafarer/PaymentFailed';
import Profile from './pages/seafarer/Profile';

// Examiner Pages
import ExaminerLayout from './pages/examiner/Layout';
import ExaminerCandidates from './pages/examiner/Candidate';
import ExaminerLiveExam from './pages/examiner/LiveExam';
import ExaminerSubmitResult from './pages/examiner/SubmitResult';
import ExaminerDashboard from './pages/examiner/Dashboard';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import ManageQuestions from './pages/superadmin/ManageQuestions';
import CreateUser from './pages/superadmin/CreateUser';

// Authority Pages
import AuthorityDashboard from './pages/authority/Dashboard';
import Review from './pages/authority/Review';
import IssuedCertificates from './pages/authority/IssuedCertificates';

// Route Guards
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ProtectedRoute><Navigate to="/login" replace /></ProtectedRoute>} />

        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}> <Dashboard /> </ProtectedRoute>} />
        <Route path="/admin/candidates" element={<ProtectedRoute allowedRoles={['admin']}><Candidates /></ProtectedRoute>} />
        <Route path="/admin/doc-review/:userId" element={<ProtectedRoute allowedRoles={['admin']}><DocReview /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute allowedRoles={['admin']}><Schedule /></ProtectedRoute>} />
        <Route path="/admin/recordings" element={<ProtectedRoute allowedRoles={['admin']}><Recordings /></ProtectedRoute>} />
        <Route path="/admin/issued-letters" element={<ProtectedRoute allowedRoles={['admin']}><IssuedLetters /></ProtectedRoute>} />

        {/* Seafarer Routes */}
        <Route path="/seafarer/dashboard" element={<ProtectedRoute allowedRoles={['seafarer']}><SeafarerDashboard /></ProtectedRoute>} />
        <Route path="/seafarer/documents" element={<ProtectedRoute allowedRoles={['seafarer']}><Documents /></ProtectedRoute>} />
        <Route path="/seafarer/book-assessment" element={<ProtectedRoute allowedRoles={['seafarer']}><BookAssessment /></ProtectedRoute>} />
        <Route path="/seafarer/join-assessment" element={<ProtectedRoute allowedRoles={['seafarer']}><JoinAssessment /></ProtectedRoute>} />
        <Route path="/seafarer/my-documents-status" element={<ProtectedRoute allowedRoles={['seafarer']}><MyDocumentsStatus /></ProtectedRoute>} />
        <Route path="/seafarer/take-mocktest" element={<ProtectedRoute allowedRoles={['seafarer']}><TakeMockTest /></ProtectedRoute>} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failed" element={<PaymentFailed />} />
        <Route
          path="/seafarer/profile"
          element={
            <ProtectedRoute allowedRoles={['seafarer']}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Examiner Routes */}
        <Route
          path="/examiner"
          element={
            <ProtectedRoute allowedRoles={["examiner"]}>
              <ExaminerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<ExaminerDashboard />} />
          <Route path="candidates" element={<ExaminerCandidates />} />
          <Route path="liveexam" element={<ExaminerLiveExam />} />
          <Route path="submitresult/:examId" element={<ExaminerSubmitResult />} />
        </Route>

        {/* Super Admin Routes */}
        <Route path="/super_admin/dashboard" element={<ProtectedRoute allowedRoles={['super_admin']}><SuperAdminDashboard /></ProtectedRoute>} />
        <Route path="/super_admin/manage-questions" element={<ProtectedRoute allowedRoles={['super_admin']}><ManageQuestions /></ProtectedRoute>} />
        <Route path="/super_admin/create-user" element={<ProtectedRoute allowedRoles={['super_admin']}><CreateUser /></ProtectedRoute>} />

        {/* Authority Routes */}
        <Route path="/authority/dashboard" element={<ProtectedRoute allowedRoles={['authority']}><AuthorityDashboard /></ProtectedRoute>} />
        <Route path="/authority/review/:candidateId" element={<ProtectedRoute allowedRoles={['authority']}><Review /></ProtectedRoute>} />
        <Route path="/authority/issued" element={<ProtectedRoute allowedRoles={['authority']}><IssuedCertificates /></ProtectedRoute>} />

        {/* 404 */}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Router>
  );
}

export default App;