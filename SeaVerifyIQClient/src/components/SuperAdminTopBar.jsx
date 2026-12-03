import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';

export default function SuperAdminTopBar() {

  const navigate = useNavigate();
  const location = useLocation();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {

    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };

  }, []);

  const user =
    JSON.parse(localStorage.getItem('user')) || {
      full_name: 'Super Admin'
    };

  const initials = user.full_name
    ? user.full_name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'SA';

  const isActivePath = (path) =>
    location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const menuItems = [
    {
      label: 'System Overview',
      path: '/super_admin/dashboard',
      icon: 'bi bi-speedometer2'
    },
    {
      label: 'Create Users',
      path: '/super_admin/create-user',
      icon: 'bi bi-person-plus-fill'
    },
    {
      label: 'Add Mock Questions',
      path: '/super_admin/manage-questions',
      icon: 'bi bi-patch-question-fill'
    }
  ];

  return (
    <div
      style={{
        backgroundColor: '#f4f7fb',
        overflowX: 'hidden'
      }}
    >

      {/* ========================================
          TOP NAVBAR
      ======================================== */}

      <div
        className="w-100"
        style={{
          backgroundColor: '#0f172a',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >

        <div
          className="d-flex align-items-center justify-content-between px-3 px-lg-4"
          style={{
            minHeight: '74px'
          }}
        >

          {/* LEFT */}
          <div className="d-flex align-items-center">

            {/* MOBILE MENU */}
            {isMobile && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="btn text-white me-3"
                style={{
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'transparent',
                  fontSize: '18px',
                  padding: '5px 12px'
                }}
              >
                ☰
              </button>
            )}

            {/* BRAND */}
            <div className="d-flex align-items-center me-lg-5">

              <div
                className="bg-danger rounded-3 d-flex align-items-center justify-content-center me-2"
                style={{
                  width: '40px',
                  height: '40px',
                  flexShrink: 0
                }}
              >
                <i className="bi bi-shield-lock-fill text-white fs-5"></i>
              </div>

              <h4
                className="fw-bold text-white m-0"
                style={{
                  fontSize: 'clamp(18px,2vw,24px)'
                }}
              >
                SeaVerifyIQ{' '}
                <span
                  className="text-danger"
                  style={{
                    fontSize: '11px'
                  }}
                >
                  CORE
                </span>
              </h4>

            </div>

            {/* DESKTOP NAV */}
            {!isMobile && (

              <ul className="nav d-flex align-items-center gap-2">

                {menuItems.map((item, index) => (

                  <li className="nav-item" key={index}>

                    <Link
                      to={item.path}
                      className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center ${
                        isActivePath(item.path)
                          ? 'active-tab fw-bold'
                          : 'text-white opacity-75 hover-bg'
                      }`}
                    >
                      <i className={`${item.icon} me-2`}></i>
                      {item.label}
                    </Link>

                  </li>

                ))}

              </ul>

            )}

          </div>

          {/* RIGHT SIDE */}
          <div className="d-flex align-items-center">

            {/* PROFILE */}
            <div
              className="d-flex align-items-center px-2 py-1 me-2"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderRadius: '30px'
              }}
            >

              <div
                className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center fw-bold me-2"
                style={{
                  width: '34px',
                  height: '34px',
                  fontSize: '12px'
                }}
              >
                {initials}
              </div>

              <div className="d-none d-sm-block">

                <span
                  className="fw-semibold d-block text-white"
                  style={{
                    fontSize: '13px',
                    lineHeight: '1.1'
                  }}
                >
                  {user.full_name}
                </span>

                <small
                  className="text-uppercase text-secondary"
                  style={{
                    fontSize: '9px',
                    letterSpacing: '0.6px'
                  }}
                >
                  Root System
                </small>

              </div>

            </div>

            {/* LOGOUT */}
            {!isMobile && (
              <button
                onClick={handleLogout}
                className="btn btn-sm btn-outline-danger rounded-3 px-3"
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Logout
              </button>
            )}

          </div>

        </div>

        {/* ========================================
            MOBILE DROPDOWN
        ======================================== */}

        {isMobile && menuOpen && (

          <div
            className="px-3 pb-3"
            style={{
              borderTop: '1px solid rgba(255,255,255,0.08)'
            }}
          >

            <ul className="nav flex-column pt-3">

              {menuItems.map((item, index) => (

                <li className="nav-item" key={index}>

                  <Link
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={`nav-link px-3 py-2 rounded-3 mb-2 d-flex align-items-center ${
                      isActivePath(item.path)
                        ? 'active-tab fw-bold'
                        : 'text-white opacity-75 hover-bg'
                    }`}
                  >
                    <i className={`${item.icon} me-2`}></i>
                    {item.label}
                  </Link>

                </li>

              ))}

              {/* MOBILE LOGOUT */}
              <li className="nav-item mt-2">

                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger w-100 rounded-3"
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </button>

              </li>

            </ul>

          </div>

        )}

      </div>

      {/* ========================================
          PAGE CONTENT
      ======================================== */}

      <div
        className="px-3 px-md-4 py-4"
        style={{
          width: '100%'
        }}
      >
        <Outlet />
      </div>

      <style>{`
        .hover-bg:hover {
          background-color: rgba(255,255,255,0.08);
          transition: 0.2s ease;
          opacity: 1 !important;
        }

        .active-tab {
          background-color: #dc2626 !important;
          color: white !important;
          opacity: 1 !important;
        }
      `}</style>

    </div>
  );
}