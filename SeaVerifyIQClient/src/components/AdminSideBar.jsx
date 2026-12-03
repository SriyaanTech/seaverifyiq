import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const AdminSideBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="text-white d-flex flex-column justify-content-between" style={{ width: '260px', backgroundColor: '#0f172a', flexShrink: 0, minHeight: '100vh' }}>
      <div>
        {/* Logo Header */}
        <div className="d-flex align-items-center p-4 border-bottom border-secondary border-opacity-25">
          <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2" style={{ width: '35px', height: '35px' }}>
            <i className="bi bi-shield-lock-fill text-white fs-5"></i>
          </div>
          <h5 className="fw-bold m-0 tracking-wide" style={{ fontSize: '15px' }}>SeaVerifyIQ — Admin</h5>
        </div>

        {/* Navigation Blocks */}
        <div className="p-3">
          <small className="text-uppercase fw-bold d-block mb-2 px-2" style={{ fontSize: '11px', letterSpacing: '1px' }}>Management</small>
          <ul className="nav nav-pills flex-column mb-4">
            <li className="nav-item">
              <Link to="/admin/dashboard" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/dashboard') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-grid-1x2-fill me-3"></i> Overview
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/admin/candidates" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/candidates') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-people-fill me-3"></i> Candidates
              </Link>
            </li>
            {/* <li className="nav-item">
              <Link to="/admin/doc-review" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/doc-review') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-folder-check me-3"></i> Doc Review
              </Link>
            </li> */}
          </ul>

          <small className="text-uppercase fw-bold d-block mb-2 px-2" style={{ fontSize: '11px', letterSpacing: '1px' }}>Examinations</small>
          <ul className="nav nav-pills flex-column mb-4">
            <li className="nav-item">
              <Link to="/admin/schedule" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/schedule') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-calendar3 me-3"></i> Schedule
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/admin/recordings" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/recordings') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-camera-reels-fill me-3"></i> Recordings
              </Link>
            </li>
          </ul>

          <small className="text-uppercase fw-bold d-block mb-2 px-2" style={{ fontSize: '11px', letterSpacing: '1px' }}>Certificates</small>
          <ul className="nav nav-pills flex-column">
            <li className="nav-item">
              <Link to="/admin/issued-letters" className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/admin/issued-letters') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}>
                <i className="bi bi-file-earmark-badge-fill me-3"></i> Issued Letters
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Logout Footer Section */}
      <div className="p-3 border-top border-secondary border-opacity-25">
        <button onClick={handleLogout} className="btn btn-sm btn-outline-danger w-100 py-2 rounded-2">
          <i className="bi bi-box-arrow-right me-2"></i> Logout
        </button>
      </div>

      <style>{`
        .hover-bg:hover { background-color: rgba(255,255,255,0.05); border-radius: 8px; opacity: 1 !important; }
        .active-tab { background-color: #2563eb !important; color: white !important; opacity: 1 !important; }
      `}</style>
    </div>
  );
};

export default AdminSideBar;