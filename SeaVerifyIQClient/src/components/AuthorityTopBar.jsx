import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const AuthorityTopBar = () => {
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
    <div
      className="w-100 text-white"
      style={{
        backgroundColor: '#0f172a',
        position: 'sticky',
        top: 0,
        zIndex: 1050,
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        padding: '1rem 0rem'
      }}
    >
      {/* Horizontal Layout Container */}
      <div className="d-flex align-items-center justify-content-between px-3 px-md-4 py-2">
        
        {/* LEFT SECTION: Logo and Branding */}
        <div className="d-flex align-items-center">
          <div
            className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
            style={{
              width: '36px',
              height: '36px'
            }}
          >
            <i className="bi bi-shield-lock-fill text-white fs-5"></i>
          </div>
          <h5 className="fw-bold m-0 tracking-wide" style={{ fontSize: '16px' }}>
            SeaVerifyIQ <span className="text-primary" style={{ fontSize: '10px' }}>GOV</span>
          </h5>
          
          {/* Vertical Divider for Desktop Navigation */}
          <div className="d-none d-md-block border-end border-secondary border-opacity-25 mx-4" style={{ height: '24px' }}></div>

          {/* MIDDLE SECTION: Horizontal Navigation Links (Desktop) */}
          <nav className="d-none d-md-block">
            <ul className="nav nav-pills d-flex flex-row align-items-center m-0 p-0">
              <li className="nav-item me-2">
                <Link 
                  to="/authority/dashboard" 
                  className={`nav-link text-white py-1.5 px-3 d-flex align-items-center rounded-3 ${isActivePath('/authority/dashboard') || location.pathname.includes('/authority/review') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}
                  style={{ fontSize: '13px' }}
                >
                  <i className="bi bi-clipboard-check-fill me-2"></i> Review Queue
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  to="/authority/issued" 
                  className={`nav-link text-white py-1.5 px-3 d-flex align-items-center rounded-3 ${isActivePath('/authority/issued') ? 'active-tab fw-bold' : 'opacity-75 hover-bg'}`}
                  style={{ fontSize: '13px' }}
                >
                  <i className="bi bi-file-earmark-check-fill me-2"></i> Issued Certificates
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* RIGHT SECTION: Officer Context Card & Actions */}
        <div className="d-flex align-items-center gap-3">
          
          {/* Inline Identity Info (Hidden on very small mobile) */}
          <div className="d-flex align-items-center px-1">
            <div 
              className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" 
              style={{ width: '32px', height: '32px', fontSize: '11px', backgroundColor: '#2563eb' }}
            >
              {initials}
            </div>
            <div className="overflow-hidden d-none d-sm-block" style={{ maxWidth: '140px' }}>
              <span className="fw-semibold d-block text-white text-truncate" style={{ fontSize: '13px', lineHeight: '1.2' }}>
                {user.full_name}
              </span>
              <small className="text-uppercase d-block font-monospace" style={{ fontSize: '8px', letterSpacing: '0.5px' }}>
                Flag Admin
              </small>
            </div>
          </div>

          {/* Quick Session Exit Action Trigger */}
          <button 
            onClick={handleLogout} 
            className="btn btn-sm btn-outline-danger d-flex align-items-center px-3 py-1.5 rounded-2 fw-semibold" 
            style={{ fontSize: '12px', height: '34px' }}
            title="Close Console Session"
          >
            <i className="bi bi-box-arrow-right me-1.5"></i>
            <span className="d-none d-lg-inline">Exit Session</span>
          </button>
        </div>
      </div>

      {/* MOBILE LOWER NAVIGATION ROW (Visible only on tiny screen widths) */}
      <div className="d-md-none border-top border-secondary border-opacity-10 px-3 py-1.5 bg-black bg-opacity-10">
        <ul className="nav nav-pills d-flex flex-row justify-content-around m-0 p-0">
          <li className="nav-item w-50 text-center me-1">
            <Link 
              to="/authority/dashboard" 
              className={`nav-link text-white py-2 d-flex align-items-center justify-content-center rounded-3 ${isActivePath('/authority/dashboard') || location.pathname.includes('/authority/review') ? 'active-tab fw-bold' : 'opacity-75'}`}
              style={{ fontSize: '12px' }}
            >
              <i className="bi bi-clipboard-check-fill me-2"></i> Review
            </Link>
          </li>
          <li className="nav-item w-50 text-center ms-1">
            <Link 
              to="/authority/issued" 
              className={`nav-link text-white py-2 d-flex align-items-center justify-content-center rounded-3 ${isActivePath('/authority/issued') ? 'active-tab fw-bold' : 'opacity-75'}`}
              style={{ fontSize: '12px' }}
            >
              <i className="bi bi-file-earmark-check-fill me-2"></i> Issued
            </Link>
          </li>
        </ul>
      </div>

      <style>{`
        .hover-bg:hover { background-color: rgba(255,255,255,0.05); border-radius: 8px; opacity: 1 !important; }
        .active-tab { background-color: #2563eb !important; color: white !important; opacity: 1 !important; }
      `}</style>
    </div>
  );
};

export default AuthorityTopBar;