import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const AuthoritySideBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Securely parse user context block from localStorage memory 
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Flag Officer' };

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const initials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'FA';

  return (
    <div className="text-white d-flex flex-column justify-content-between text-start" style={{ width: '260px', backgroundColor: '#0f172a', flexShrink: 0, minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      <div>
        {/* Logo Brand Header Block Area */}
        <div className="d-flex align-items-center p-4 border-bottom border-secondary border-opacity-25">
          <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2" style={{ width: '35px', height: '35px', backgroundColor: '#2563eb' }}>
            <i className="bi bi-bank2 text-white fs-5"></i>
          </div>
          <h5 className="fw-bold m-0 tracking-wide" style={{ fontSize: '16px' }}>SeaVerifyIQ <span className="text-primary" style={{ fontSize: '10px' }}>GOV</span></h5>
        </div>

        {/* Console Working Roster Navigation Items */}
        <div className="p-3">
          <small className="text-uppercase fw-bold d-block mb-2 px-2" style={{ fontSize: '11px', letterSpacing: '1px', color: '#64748b' }}>Maritime Oversight</small>
          <ul className="nav nav-pills flex-column mb-4">
            <li className="nav-item">
              <Link 
                to="/authority/dashboard" 
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/authority/dashboard') || location.pathname.includes('/authority/review') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}
              >
                <i className="bi bi-clipboard-check-fill me-3"></i> Review Queue
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to="/authority/issued" 
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${isActivePath('/authority/issued') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}
              >
                <i className="bi bi-file-earmark-check-fill me-3"></i> Issued Certificates
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Flag State Officer Session Card Footer */}
      <div className="p-3 border-top border-secondary border-opacity-25 bg-black bg-opacity-20">
        <div className="d-flex align-items-center mb-3 px-1">
          <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2.5 fw-bold" style={{ width: '34px', height: '34px', fontSize: '12px', backgroundColor: '#2563eb' }}>
            {initials}
          </div>
          <div className="overflow-hidden">
            <span className="fw-semibold d-block text-white text-truncate" style={{ fontSize: '13px' }}>{user.full_name}</span>
            <small className="text-muted text-uppercase d-block font-monospace" style={{ fontSize: '9px', letterSpacing: '0.5px' }}>Flag Administration</small>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-sm btn-outline-danger w-100 py-2 rounded-2 fw-semibold" style={{ fontSize: '12px' }}>
          <i className="bi bi-box-arrow-right me-2"></i> Close Console Session
        </button>
      </div>

      <style>{`
        .hover-bg:hover { background-color: rgba(255,255,255,0.05); border-radius: 8px; opacity: 1 !important; }
        .active-tab { background-color: #2563eb !important; color: white !important; opacity: 1 !important; }
      `}</style>
    </div>
  );
};

export default AuthoritySideBar;