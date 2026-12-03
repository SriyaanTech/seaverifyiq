import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiUrl } from "./../../../URL";
import SideBar from '../../components/SeafarerSideBar';
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function SeafarerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'John Doe' };

  // Metric & Timeline States
  const [metrics, setMetrics] = useState({
    profileStatus: 'Pending',
    verifiedDocs: 0,
    totalDocs: 8,
    examDate: 'Not Scheduled',
    certStatus: 'Pending'
  });

  const [timeline, setTimeline] = useState({
    registered: true,
    profileVerified: false,
    docsApproved: false,
    examScheduled: false,
    certIssued: false
  });

  useEffect(() => {
    if (!user.id) return;

    const fetchDashboardMetrics = async () => {
      try {
        const response = await fetch(`${apiUrl}/seafarer/dashboard-summary/${user.id}`);
        const data = await response.json();
        if (response.ok && data.success) {
          // Updates top row matrix cards with real data from DB
          setMetrics(data.metrics);
          
          // Updates bottom interactive journey sequence ticks with real data from DB
          setTimeline(data.timeline);
        }
      } catch (error) {
        console.error('Error fetching layout data metrics:', error);
      }
    };

    fetchDashboardMetrics();
  }, [user.id]);
  
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Extract initial name for Avatar Badge
  const avatarInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2) : 'JD';

  return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      
      <SeafarerTopBar />

      <div className="flex-grow-1 d-flex flex-column">

        {/* Dashboard Work Area */}
        <div className="p-4 flex-grow-1" style={{ overflowY: 'auto' }}>
          
          {/* Welcome Text */}
          <div className="mb-4">
            
          </div>

          {/* 3. Top Row Metrics Scoreboard Grid */}
          <div className="row g-3 mb-4">
            {/* Profile Analytics Card */}
            <div className="col-md-3">
              <div className="card h-100 p-3 border-0 shadow-sm bg-white rounded-4">
                <small className="text-uppercase text-muted fw-bold tracking-wider" style={{ fontSize: '11px' }}>Profile</small>
                <h3 className={`my-2 fw-bold ${metrics.profileStatus === 'Verified' ? 'text-success' : 'text-warning'}`}>
                  {metrics.profileStatus}
                </h3>
                <div>
                  <span className={`badge px-2.5 py-1 rounded-pill small fw-semibold ${metrics.profileStatus === 'Verified' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                    {metrics.profileStatus === 'Verified' ? '✓ Active' : '● Incomplete'}
                  </span>
                </div>
              </div>
            </div>

            {/* Documents Counter Card */}
            <div className="col-md-3">
              <div className="card h-100 p-3 border-0 shadow-sm bg-white rounded-4">
                <small className="text-uppercase text-muted fw-bold tracking-wider" style={{ fontSize: '11px' }}>Documents</small>
                <h3 className="fw-bold my-2 text-dark">{metrics.verifiedDocs}/{metrics.totalDocs}</h3>
                <div>
                  {metrics.totalDocs - metrics.verifiedDocs > 0 ? (
                    <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill small">
                      Pending {metrics.totalDocs - metrics.verifiedDocs}
                    </span>
                  ) : (
                    <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill small">
                      All Approved
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Examination Metrics Card */}
            <div className="col-md-3">
              <div className="card h-100 p-3 border-0 shadow-sm bg-white rounded-4">
                <small className="text-uppercase text-muted fw-bold tracking-wider" style={{ fontSize: '11px' }}>Exam</small>
                <h4 className="fw-bold my-2.5 text-dark" style={{ minHeight: '38px' }}>
                  {metrics.examDate !== 'Not Scheduled' ? 'Scheduled' : 'Unscheduled'}
                </h4>
                <div>
                  <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${metrics.examDate !== 'Not Scheduled' ? 'bg-primary-subtle text-primary' : 'bg-light text-secondary border'}`}>
                    {metrics.examDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Endorsement Certificate Card */}
            <div className="col-md-3">
              <div className="card h-100 p-3 border-0 shadow-sm bg-white rounded-4">
                <small className="text-uppercase text-muted fw-bold tracking-wider" style={{ fontSize: '11px' }}>Certificate</small>
                <h3 className={`fw-bold my-2 ${metrics.certStatus === 'Issued' ? 'text-success' : 'text-muted'}`}>
                  {metrics.certStatus}
                </h3>
                <div>
                  <span className={`badge px-2.5 py-1.5 rounded-pill small fw-semibold ${metrics.certStatus === 'Issued' ? 'bg-success-subtle text-success' : 'bg-light text-secondary border'}`}>
                    {metrics.certStatus === 'Issued' ? 'Available' : 'Post-exam'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Timeline Component Card Area */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            <h5 className="fw-bold text-dark mb-4">Certification Journey</h5>

            <div className="position-relative ps-2">
              {/* Step 1: Registration Status */}
              <div className="d-flex mb-4 position-relative">
                <div className="me-3 z-1 bg-white">
                  <i className="bi bi-check-circle-fill text-success fs-4"></i>
                </div>
                <div className="pt-0.5">
                  <h6 className="fw-bold text-dark m-0">Registration Complete</h6>
                  <small className="text-muted">Verified — Account Active</small>
                </div>
              </div>

              {/* Step 2: Basic Identity Checking Verification */}
              <div className="d-flex mb-4 position-relative">
                <div className="me-3 z-1 bg-white">
                  <i className={`bi ${timeline.profileVerified ? 'bi-check-circle-fill text-success' : 'bi-circle text-muted'} fs-4`}></i>
                </div>
                <div className="pt-0.5">
                  <h6 className={`fw-bold m-0 ${timeline.profileVerified ? 'text-dark' : 'text-muted'}`}>Profile Managed by System</h6>
                  <small className="text-muted">
                    {timeline.profileVerified ? 'Form Records Initialized' : 'Awaiting profile initialization'}
                  </small>
                </div>
              </div>

              {/* Step 3: Document Status Evaluation Module */}
              <div className="d-flex mb-4 position-relative">
                <div className="me-3 z-1 bg-white">
                  <div className={`d-flex align-items-center justify-content-center rounded-circle ${timeline.docsApproved ? 'bg-success text-white' : 'bg-primary-subtle text-primary'}`} style={{ width: '24px', height: '24px' }}>
                    <i className={`bi ${timeline.docsApproved ? 'bi-check small' : 'bi-file-earmark-text small'}`}></i>
                  </div>
                </div>
                <div className="pt-0.5">
                  <h6 className={`fw-bold m-0 ${metrics.verifiedDocs > 0 ? 'text-dark' : 'text-muted'}`}>Document Upload & Approval</h6>
                  <small className="text-muted">
                    {timeline.docsApproved ? 'All documents approved' : `In progress — ${metrics.verifiedDocs} of ${metrics.totalDocs} verified`}
                  </small>
                </div>
              </div>

              {/* Step 4: Examination Execution Node */}
              <div className="d-flex mb-4 position-relative">
                <div className="me-3 z-1 bg-white">
                  <div className={`d-flex align-items-center justify-content-center border rounded-circle ${timeline.examScheduled ? 'bg-primary text-white border-primary' : 'bg-light text-muted'}`} style={{ width: '24px', height: '24px' }}>
                    <i className="bi bi-camera-video small"></i>
                  </div>
                </div>
                <div className="pt-0.5">
                  <h6 className={`fw-bold m-0 ${timeline.examScheduled ? 'text-dark' : 'text-muted'}`}>Online Oral Examination</h6>
                  <small className="text-muted">
                    {timeline.examScheduled ? `Scheduled — ${metrics.examDate}` : 'Awaiting document clearance to unlock booking'}
                  </small>
                </div>
              </div>

              {/* Step 5: Final Certificate Handover */}
              <div className="d-flex position-relative">
                <div className="me-3 z-1 bg-white">
                  <div className={`d-flex align-items-center justify-content-center border rounded-circle ${timeline.certIssued ? 'bg-success text-white border-success' : 'bg-light text-muted'}`} style={{ width: '24px', height: '24px' }}>
                    <i className="bi bi-award small"></i>
                  </div>
                </div>
                <div className="pt-0.5">
                  <h6 className={`fw-bold m-0 ${timeline.certIssued ? 'text-dark' : 'text-muted'}`}>Certificate Issuance</h6>
                  <small className="text-muted">
                    {timeline.certIssued ? 'Official completion letter issued' : 'Pending examination result'}
                  </small>
                </div>
              </div>

              {/* Vertical Connector Line Graphic */}
              <div className="position-absolute" style={{ left: '19px', top: '25px', bottom: '15px', width: '2px', backgroundColor: '#e5e7eb', zIndex: '0' }}></div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}