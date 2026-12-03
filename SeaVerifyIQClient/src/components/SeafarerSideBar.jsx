import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { apiUrl } from '../../URL';

const SideBar = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const [metrics, setMetrics] = useState(null);

  const [fetching, setFetching] = useState(true);

  /**
   * ============================================
   * USER CONTEXT
   * ============================================
   */

  const user =
    JSON.parse(localStorage.getItem('user')) || {
      id: null,
      full_name: 'Seafarer'
    };

  /**
   * ============================================
   * FETCH DASHBOARD METRICS
   * ============================================
   */

  useEffect(() => {

    if (!user.id) {

      setFetching(false);

      return;
    }

    const fetchSidebarMetrics = async () => {

      try {

        const response = await fetch(
          `${apiUrl}/seafarer/dashboard-summary/${user.id}`
        );

        const data = await response.json();

        if (response.ok && data.success) {

          setMetrics(data.metrics);

        } else {

          console.error(
            'Sidebar engine failed to resolve state payloads.'
          );
        }

      } catch (error) {

        console.error(
          'Network sync failure inside sidebar component:',
          error
        );

      } finally {

        setFetching(false);
      }
    };

    fetchSidebarMetrics();

  }, [user.id]);

  /**
   * ============================================
   * METRICS EXTRACTION
   * ============================================
   */

  const profileStatus =
    metrics?.profileStatus || 'Pending';

  const verifiedDocs =
    Number(metrics?.verifiedDocs || 0);

  const totalDocs =
    Number(metrics?.totalDocs || 0);

  const mockTestPassed =
    metrics?.mockTestPassed || false;

  const joinAssessmentEnabled =
    metrics?.joinAssessmentEnabled || false;

  const assessmentStatus =
    metrics?.assessmentStatus || 'Pending';

  /**
   * ============================================
   * DOCUMENT UNLOCK LOGIC
   * ============================================
   */

  const isUnlocked =
    profileStatus.toLowerCase() === 'verified' ||
    (totalDocs > 0 && verifiedDocs === totalDocs);

  /**
   * ============================================
   * ACTIVE ROUTE MATCH
   * ============================================
   */

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  /**
   * ============================================
   * LOGOUT
   * ============================================
   */

  const handleLogout = () => {

    localStorage.clear();

    navigate('/login');
  };

  return (
    <div
      className="text-white d-flex flex-column justify-content-between text-start"
      style={{
        width: '260px',
        backgroundColor: '#0f172a',
        flexShrink: 0,
        minHeight: '100vh'
      }}
    >

      <div>

        {/* ============================================
            LOGO HEADER
        ============================================ */}

        <div className="d-flex align-items-center p-4 border-bottom border-secondary border-opacity-25">

          <div
            className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
            style={{
              width: '35px',
              height: '35px'
            }}
          >
            <i className="bi bi-shield-check text-white fs-5"></i>
          </div>

          <h5 className="fw-bold m-0 tracking-wide">
            SeaVerifyIQ
          </h5>
        </div>

        {/* ============================================
            NAVIGATION AREA
        ============================================ */}

        <div className="p-3">

          {/* ============================================
              OVERVIEW
          ============================================ */}

          <small
            className="text-uppercase fw-bold d-block mb-2 px-2"
            style={{
              fontSize: '11px',
              letterSpacing: '1px',
              color: '#64748b'
            }}
          >
            Overview
          </small>

          <ul className="nav nav-pills flex-column mb-4">

            <li className="nav-item">

              <Link
                to="/seafarer/dashboard"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/seafarer/dashboard')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >

                <i className="bi bi-grid-1x2-fill me-3"></i>

                Dashboard

              </Link>

            </li>

          </ul>

          {/* ============================================
              PROFILE
          ============================================ */}

          <small
            className="text-uppercase fw-bold d-block mb-2 px-2"
            style={{
              fontSize: '11px',
              letterSpacing: '1px',
              color: '#64748b'
            }}
          >
            Profile
          </small>

          <ul className="nav nav-pills flex-column mb-4">

            <li className="nav-item">

              <Link
                to="/seafarer/documents"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/seafarer/documents')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >

                <i className="bi bi-folder2-open me-3"></i>

                Documents

              </Link>

            </li>

            <li className="nav-item">

              <Link
                to="/seafarer/my-documents-status"
                className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                  isActivePath('/seafarer/my-documents-status')
                    ? 'active-tab fw-bold'
                    : 'opacity-75 hover-bg'
                }`}
              >

                <i className="bi bi-folder2-open me-3"></i>

                My Documents Status

              </Link>

            </li>

          </ul>

          {/* ============================================
              EXAMINATION
          ============================================ */}

          <small
            className="text-uppercase fw-bold d-block mb-2 px-2"
            style={{
              fontSize: '11px',
              letterSpacing: '1px',
              color: '#64748b'
            }}
          >
            Examination
          </small>

          <ul className="nav nav-pills flex-column mb-4">

            {/* ============================================
                TAKE MOCK TEST / BOOK ASSESSMENT
            ============================================ */}

            <li className="nav-item">

              {fetching ? (

                <div className="nav-link small py-2.5 px-3 text-muted">

                  <span className="spinner-border spinner-border-sm me-2"></span>

                  Checking metrics...

                </div>

              ) : !isUnlocked ? (

                <div
                  className="nav-link text-white opacity-25 py-2.5 px-3 mb-1 d-flex align-items-center locked-tab-layout"
                  title="Your uploaded documents must be approved by the admin to unlock the Mock Test segment."
                >

                  <i className="bi bi-lock-fill me-3 text-secondary"></i>

                  Take Mock Test

                </div>

              ) : mockTestPassed ? (

                <Link
                  to="/seafarer/book-assessment"
                  className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                    isActivePath('/seafarer/book-assessment')
                      ? 'active-tab fw-bold'
                      : 'opacity-75 hover-bg'
                  }`}
                >

                  <i className="bi bi-calendar-check me-3"></i>

                  Book Assessment

                </Link>

              ) : (

                <Link
                  to="/seafarer/take-mocktest"
                  className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                    isActivePath('/seafarer/take-mocktest')
                      ? 'active-tab fw-bold'
                      : 'opacity-75 hover-bg'
                  }`}
                >

                  <i className="bi bi-shield-exclamation me-3 text-warning"></i>

                  Take Mock Test

                </Link>

              )}

            </li>

            {/* ============================================
                JOIN ASSESSMENT
            ============================================ */}

            <li className="nav-item">

              {fetching ? null : (

                isUnlocked &&
                mockTestPassed &&
                joinAssessmentEnabled

              ) ? (

                <Link
                  to="/seafarer/join-assessment"
                  className={`nav-link text-white py-2.5 px-3 mb-1 d-flex align-items-center rounded-3 ${
                    isActivePath('/seafarer/join-assessment')
                      ? 'active-tab fw-bold'
                      : 'opacity-75 hover-bg'
                  }`}
                >

                  <i className="bi bi-camera-video me-3"></i>

                  Join Assessment

                </Link>

              ) : (

                <div
                  className="nav-link text-white opacity-25 py-2.5 px-3 mb-1 d-flex align-items-center locked-tab-layout"
                  style={{ cursor: 'not-allowed' }}
                  title={
                    assessmentStatus === 'Pending'
                      ? 'Awaiting admin approval and examiner allocation.'
                      : 'Assessment room has not been activated yet.'
                  }
                >

                  <i className="bi bi-lock-fill me-3 text-secondary"></i>

                  Join Assessment

                </div>

              )}

            </li>

          </ul>

        </div>
      </div>

      {/* ============================================
          FOOTER LOGOUT
      ============================================ */}

      <div className="p-3 border-top border-secondary border-opacity-25">

        <button
          onClick={handleLogout}
          className="btn btn-sm btn-outline-danger w-100 py-2 rounded-2 fw-semibold"
        >

          <i className="bi bi-box-arrow-right me-2"></i>

          Log Out

        </button>

      </div>

      {/* ============================================
          STYLES
      ============================================ */}

      <style>{`

        .hover-bg:hover {
          background-color: rgba(255,255,255,0.05);
          border-radius: 8px;
          opacity: 1 !important;
        }

        .active-tab {
          background-color: #2563eb !important;
          color: white !important;
          opacity: 1 !important;
        }

        .locked-tab-layout {
          cursor: not-allowed !important;
          user-select: none;
        }

      `}</style>

    </div>
  );
};

export default SideBar;