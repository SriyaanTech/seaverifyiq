import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { apiUrl } from '../../URL';

const SeafarerTopBar = () => {

  const navigate = useNavigate();

  const location = useLocation();

  const [metrics, setMetrics] = useState(null);

  const [fetching, setFetching] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);



  const user =
    JSON.parse(localStorage.getItem('user')) || {
      id: null,
      full_name: 'Seafarer'
    };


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
        }

      } catch (error) {

        console.error(error);

      } finally {

        setFetching(false);
      }
    };

    fetchSidebarMetrics();

  }, [user.id]);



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



  const isUnlocked =
    profileStatus.toLowerCase() === 'verified' ||
    (totalDocs > 0 && verifiedDocs === totalDocs);


  const isActivePath = (path) => {
    return location.pathname === path;
  };



  const handleLogout = () => {

    localStorage.clear();

    navigate('/login');
  };



  useEffect(() => {

    setMobileMenuOpen(false);

  }, [location.pathname]);

  return (
    <>
      <div className="top-navbar-wrapper">


        <div className="navbar-left-section">

          {/* LOGO */}

          <div className="brand-wrapper">

            <div
              className="brand-icon"
            >
              <i className="bi bi-shield-check text-white fs-5"></i>
            </div>

            <h3 className="brand-title">
              SeaVerifyIQ
            </h3>

          </div>

        </div>



        <div className="desktop-nav-links">

          <Link
            to="/seafarer/dashboard"
            className={`top-nav-link ${isActivePath('/seafarer/dashboard')
              ? 'top-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-grid-1x2-fill me-2"></i>
            Dashboard
          </Link>

          <Link
            to="/seafarer/documents"
            className={`top-nav-link ${isActivePath('/seafarer/documents')
              ? 'top-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-folder2-open me-2"></i>
            Documents
          </Link>

          <Link
            to="/seafarer/my-documents-status"
            className={`top-nav-link ${isActivePath('/seafarer/my-documents-status')
              ? 'top-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-clipboard-check me-2"></i>
            Status
          </Link>

          {/* MOCK TEST */}

          {!fetching && isUnlocked && !mockTestPassed && (
            <Link
              to="/seafarer/take-mocktest"
              className={`top-nav-link ${isActivePath('/seafarer/take-mocktest')
                ? 'top-nav-active'
                : ''
                }`}
            >
              <i className="bi bi-journal-check me-2"></i>
              Pre-Oral Assessment
            </Link>
          )}

          {/* BOOK ASSESSMENT */}

          {!fetching && isUnlocked && mockTestPassed && (
            <Link
              to="/seafarer/book-assessment"
              className={`top-nav-link ${isActivePath('/seafarer/book-assessment')
                ? 'top-nav-active'
                : ''
                }`}
            >
              <i className="bi bi-calendar-check me-2"></i>
              Book Assessment
            </Link>
          )}

          {/* JOIN ASSESSMENT */}

          {/* {!fetching &&
            isUnlocked &&
            mockTestPassed &&
            joinAssessmentEnabled ? (
            <Link
              to="/seafarer/join-assessment"
              className={`top-nav-link ${isActivePath('/seafarer/join-assessment')
                ? 'top-nav-active'
                : ''
                }`}
            >
              <i className="bi bi-camera-video me-2"></i>
              Join Assessment
            </Link>
          ) : (
            <div className="top-nav-disabled">
              <i className="bi bi-lock-fill me-2"></i>
              Join Assessment
            </div>
          )} */}

        </div>



        <div className="right-section">

          {/* USER */}

          {/* <div className="user-wrapper">

            <div className="user-avatar">
              {user.full_name?.charAt(0)}
            </div>

            <span className="user-name-text">
              {user.full_name}
            </span>

          </div> */}
          <Link
            to="/seafarer/profile"
            className="user-wrapper profile-link"
          >
            <div className="user-avatar">
              {user.full_name?.charAt(0)}
            </div>

            <span className="user-name-text">
              {user.full_name}
            </span>
          </Link>

          {/* LOGOUT */}

          <button
            onClick={handleLogout}
            className="logout-btn"
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>

          {/* MOBILE TOGGLE */}

          <button
            className="mobile-menu-toggle"
            onClick={() =>
              setMobileMenuOpen(!mobileMenuOpen)
            }
          >
            <i className={`bi ${mobileMenuOpen
              ? 'bi-x-lg'
              : 'bi-list'
              }`}></i>
          </button>

        </div>

      </div>



      {mobileMenuOpen && (
        <div className="mobile-nav-container">

          <Link
            to="/seafarer/dashboard"
            className={`mobile-nav-link ${isActivePath('/seafarer/dashboard')
              ? 'mobile-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-grid-1x2-fill me-2"></i>
            Dashboard
          </Link>

          <Link
            to="/seafarer/documents"
            className={`mobile-nav-link ${isActivePath('/seafarer/documents')
              ? 'mobile-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-folder2-open me-2"></i>
            Documents
          </Link>

          <Link
            to="/seafarer/my-documents-status"
            className={`mobile-nav-link ${isActivePath('/seafarer/my-documents-status')
              ? 'mobile-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-clipboard-check me-2"></i>
            Status
          </Link>

          {!fetching &&
            isUnlocked &&
            !mockTestPassed && (
              <Link
                to="/seafarer/take-mocktest"
                className={`mobile-nav-link ${isActivePath('/seafarer/take-mocktest')
                  ? 'mobile-nav-active'
                  : ''
                  }`}
              >
                <i className="bi bi-journal-check me-2"></i>
                Mock Test
              </Link>
            )}

          {!fetching &&
            isUnlocked &&
            mockTestPassed && (
              <Link
                to="/seafarer/book-assessment"
                className={`mobile-nav-link ${isActivePath('/seafarer/book-assessment')
                  ? 'mobile-nav-active'
                  : ''
                  }`}
              >
                <i className="bi bi-calendar-check me-2"></i>
                Book Assessment
              </Link>
            )}

          {!fetching &&
            isUnlocked &&
            mockTestPassed &&
            joinAssessmentEnabled ? (
            <Link
              to="/seafarer/join-assessment"
              className={`mobile-nav-link ${isActivePath('/seafarer/join-assessment')
                ? 'mobile-nav-active'
                : ''
                }`}
            >
              <i className="bi bi-camera-video me-2"></i>
              Join Assessment
            </Link>
          ) : (
            <div className="mobile-nav-disabled">
              <i className="bi bi-lock-fill me-2"></i>
              Join Assessment
            </div>
          )}

          <Link
            to="/seafarer/profile"
            className={`mobile-nav-link ${isActivePath('/seafarer/profile')
              ? 'mobile-nav-active'
              : ''
              }`}
          >
            <i className="bi bi-person-circle me-2"></i>
            My Profile
          </Link>

          <button
            onClick={handleLogout}
            className="btn btn-outline-danger w-100 rounded-3"
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Log Out
          </button>

        </div>
      )}


      <style>{`

        .top-navbar-wrapper {
          width: 100%;
          min-height: 82px;
          background: #071225;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          position: sticky;
          top: 0;
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 24px;
          gap: 20px;
        }

        .navbar-left-section {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }

        .brand-wrapper {
          display: flex;
          align-items: center;
        }

        .brand-icon {
          width: 42px;
          height: 42px;
          background: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          margin-right: 12px;
          flex-shrink: 0;
        }

        .brand-title {
          color: white;
          font-weight: 700;
          margin: 0;
          font-size: 1.55rem;
          white-space: nowrap;
        }

        .desktop-nav-links {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .desktop-nav-links::-webkit-scrollbar {
          display: none;
        }

        .top-nav-link {
          color: rgba(255,255,255,0.75);
          text-decoration: none;
          padding: 11px 16px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          font-weight: 600;
          transition: all 0.2s ease;
          white-space: nowrap;
          flex-shrink: 0;
          font-size: 14px;
        }

        .top-nav-link:hover {
          background: rgba(255,255,255,0.08);
          color: white;
        }

        .top-nav-active {
          background: #2563eb;
          color: white !important;
        }

        .top-nav-disabled {
          opacity: 0.35;
          color: white;
          padding: 11px 16px;
          display: flex;
          align-items: center;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: not-allowed;
          font-size: 14px;
        }

        .right-section {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .user-wrapper {
          display: flex;
          align-items: center;
        }

        .user-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: #2563eb;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          margin-right: 10px;
          flex-shrink: 0;
        }

        .user-name-text {
          color: white;
          font-weight: 600;
          white-space: nowrap;
          font-size: 14px;
        }

        .logout-btn {
          border: none;
          background: #dc2626;
          color: white;
          padding: 10px 18px;
          border-radius: 12px;
          font-weight: 600;
          transition: 0.2s ease;
          white-space: nowrap;
        }

        .logout-btn:hover {
          background: #b91c1c;
        }

        .mobile-menu-toggle {
          display: none;
          width: 42px;
          height: 42px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.06);
          color: white;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .mobile-nav-container {
          width: 100%;
          background: #071225;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          display: flex;
          flex-direction: column;
          padding: 14px;
          gap: 8px;
          position: sticky;
          top: 82px;
          z-index: 998;
        }

        .mobile-nav-link {
          color: rgba(255,255,255,0.8);
          text-decoration: none;
          padding: 14px 16px;
          border-radius: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          transition: 0.2s ease;
        }

        .mobile-nav-link:hover {
          background: rgba(255,255,255,0.08);
          color: white;
        }

        .mobile-nav-active {
          background: #2563eb;
          color: white !important;
        }

        .mobile-nav-disabled {
          opacity: 0.4;
          color: white;
          padding: 14px 16px;
          border-radius: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          cursor: not-allowed;
        }
          .mobile-logout-btn {
            width: 100%;
            border: 1px solid rgba(220,38,38,0.35);
            background: rgba(220,38,38,0.12);
            color: white;
            padding: 14px 16px;
            border-radius: 12px;
            font-weight: 600;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: 0.2s ease;
            margin-top: 6px;
          }

          .mobile-logout-btn:hover {
            background: rgba(220,38,38,0.22);
          }
                    .profile-link {
            text-decoration: none;
            transition: 0.2s ease;
            padding: 6px 10px;
            border-radius: 12px;
          }

          .profile-link:hover {
            background: rgba(255,255,255,0.08);
          }
            

        /* ============================================
           RESPONSIVE
        ============================================ */

       

        @media (max-width: 992px) {

          .desktop-nav-links {
            display: none;
          }

          .mobile-menu-toggle {
            display: flex;
          }

          .logout-btn {
            display: none;
          }

          .top-navbar-wrapper {
            padding: 14px 18px;
          }

          .brand-title {
            font-size: 1.3rem;
          }

        }

        @media (max-width: 576px) {

          .top-navbar-wrapper {
            min-height: 74px;
            padding: 12px 14px;
          }

          .brand-title {
            font-size: 1.1rem;
          }

          .brand-icon {
            width: 38px;
            height: 38px;
            margin-right: 10px;
          }

          .user-avatar {
            width: 38px;
            height: 38px;
          }

          .mobile-nav-container {
            top: 74px;
          }

        }

      `}</style>
    </>
  );
};

export default SeafarerTopBar;