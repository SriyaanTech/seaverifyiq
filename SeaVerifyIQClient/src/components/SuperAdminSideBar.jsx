import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

export default function SuperAdminSideBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Super Admin' };

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const initials = user.full_name
    ? user.full_name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'SA';

  return (
    <div
      className="text-white d-flex flex-column justify-content-between text-start"
      style={{
        width: '260px',
        backgroundColor: '#0f172a',
        flexShrink: 0,
        minHeight: '100vh',
        fontFamily: 'Inter, sans-serif'
      }}
    >
      <div>
        {/* Logo Title Brand Header */}
        <div className="d-flex align-items-center p-4 border-bottom border-secondary border-opacity-25">
          <div
            className="bg-danger rounded-3 d-flex align-items-center justify-content-center me-2"
            style={{ width: '35px', height: '35px' }}
          >
            <i className="bi bi-shield-lock-fill text-white fs-5"></i>
          </div>

          <h5 className="fw-bold m-0 tracking-wide" style={{ fontSize: '16px' }}>
            SeaVerifyIQ{' '}
            <span className="text-danger" style={{ fontSize: '10px' }}>
              CORE
            </span>
          </h5>
        </div>

        {/* Navigation */}
        <div className="p-3">

          {/* CONTROL CONSOLE */}
          <small
            className="text-uppercase fw-bold d-block mb-2 px-2"
            style={{
              fontSize: '11px',
              letterSpacing: '1px',
              color: '#64748b'
            }}
          >
            Control Console
          </small>

          <ul className="nav nav-pills flex-column mb-4">

            {/* Dashboard */}
            <li className="nav-item">
              <Link
                to="/super_admin/dashboard"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/super_admin/dashboard')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-speedometer2 me-3"></i>
                System Overview
              </Link>
            </li>

            {/* Create Users */}
            <li className="nav-item">
              <Link
                to="/super_admin/create-user"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/super_admin/create-user')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-person-plus-fill me-3"></i>
                Create Users
              </Link>
            </li>

          </ul>

          {/* MOCK TEST SECTION */}
          <small
            className="text-uppercase fw-bold d-block mb-2 px-2"
            style={{
              fontSize: '11px',
              letterSpacing: '1px',
              color: '#64748b'
            }}
          >
            Test Bank Engine
          </small>

          <ul className="nav nav-pills flex-column mb-4">

            <li className="nav-item">
              <Link
                to="/super_admin/manage-questions"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/super_admin/manage-questions')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >
                <i className="bi bi-patch-question-fill me-3"></i>
                Add Mock Questions
              </Link>
            </li>

          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-top border-secondary border-opacity-25 bg-black bg-opacity-20">

        <div className="d-flex align-items-center mb-3 px-1">

          <div
            className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center me-2.5 fw-bold"
            style={{
              width: '34px',
              height: '34px',
              fontSize: '12px'
            }}
          >
            {initials}
          </div>

          <div className="overflow-hidden">
            <span
              className="fw-semibold d-block text-white text-truncate"
              style={{ fontSize: '13px' }}
            >
              {user.full_name}
            </span>

            <small
              className="text-muted text-uppercase d-block font-monospace"
              style={{
                fontSize: '9px',
                letterSpacing: '0.5px'
              }}
            >
              Root System
            </small>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-sm btn-outline-danger w-100 py-2 rounded-2 fw-semibold"
          style={{ fontSize: '12px' }}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Shutdown Session
        </button>
      </div>

      <style>{`
        .hover-bg:hover {
          background-color: rgba(255,255,255,0.05);
          border-radius: 8px;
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