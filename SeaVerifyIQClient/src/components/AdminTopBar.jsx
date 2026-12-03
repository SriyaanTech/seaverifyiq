import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const AdminTopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);

      if (!mobile) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const closeMobileMenu = () => {
    if (isMobile) {
      setMenuOpen(false);
    }
  };

  return (
    <>
      {/* TOP NAVBAR */}
      <div
        className="w-100 text-white"
        style={{
          backgroundColor: '#0f172a',
          position: 'sticky',
          top: 0,
          zIndex: 1050,
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        <div className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3">

          {/* LEFT LOGO */}
          <div className="d-flex align-items-center">
            <div
              className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
              style={{
                width: '38px',
                height: '38px'
              }}
            >
              <i className="bi bi-shield-lock-fill text-white fs-5"></i>
            </div>

            <h5
              className="fw-bold m-0"
              style={{
                fontSize: '15px',
                whiteSpace: 'nowrap'
              }}
            >
              SeaVerifyIQ — Admin
            </h5>
          </div>

          {/* DESKTOP MENU */}
          {!isMobile && (
            <div className="d-flex align-items-center gap-2">

              <Link
                to="/admin/dashboard"
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/dashboard')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-grid-1x2-fill me-2"></i>
                Overview
              </Link>

              <Link
                to="/admin/candidates"
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/candidates')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-people-fill me-2"></i>
                Candidates
              </Link>

              <Link
                to="/admin/schedule"
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/schedule')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-calendar3 me-2"></i>
                Schedule
              </Link>

              <Link
                to="/admin/recordings"
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/recordings')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-camera-reels-fill me-2"></i>
                Recordings
              </Link>

              <Link
                to="/admin/issued-letters"
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/issued-letters')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-file-earmark-text-fill me-2"></i>
                Issued Letters
              </Link>

              <button
                onClick={handleLogout}
                className="btn btn-sm btn-outline-danger ms-2 px-3"
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Logout
              </button>
            </div>
          )}

          {/* MOBILE MENU BUTTON */}
          {isMobile && (
            <button
              className="btn text-white border-0 shadow-none"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                fontSize: '24px'
              }}
            >
              <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
            </button>
          )}
        </div>

        {/* MOBILE DROPDOWN MENU */}
        {isMobile && menuOpen && (
          <div
            className="px-3 pb-3"
            style={{
              backgroundColor: '#0f172a',
              borderTop: '1px solid rgba(255,255,255,0.06)'
            }}
          >
            <div className="d-flex flex-column gap-2">

              <Link
                to="/admin/dashboard"
                onClick={closeMobileMenu}
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/dashboard')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-grid-1x2-fill me-2"></i>
                Overview
              </Link>

              <Link
                to="/admin/candidates"
                onClick={closeMobileMenu}
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/candidates')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-people-fill me-2"></i>
                Candidates
              </Link>

              <Link
                to="/admin/schedule"
                onClick={closeMobileMenu}
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/schedule')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-calendar3 me-2"></i>
                Schedule
              </Link>

              <Link
                to="/admin/recordings"
                onClick={closeMobileMenu}
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/recordings')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-camera-reels-fill me-2"></i>
                Recordings
              </Link>

              <Link
                to="/admin/issued-letters"
                onClick={closeMobileMenu}
                className={`nav-link text-white px-3 py-2 rounded-3 ${
                  isActivePath('/admin/issued-letters')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-file-earmark-text-fill me-2"></i>
                Issued Letters
              </Link>

              <button
                onClick={handleLogout}
                className="btn btn-outline-danger mt-2"
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .hover-bg:hover {
          background-color: rgba(255,255,255,0.06);
          opacity: 1 !important;
          transition: 0.2s;
        }

        .active-tab {
          background-color: #2563eb !important;
          color: white !important;
          opacity: 1 !important;
        }
      `}</style>
    </>
  );
};

export default AdminTopBar;