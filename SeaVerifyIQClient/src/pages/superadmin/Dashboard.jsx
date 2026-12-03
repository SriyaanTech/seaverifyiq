import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import SuperAdminSideBar from '../../components/SuperAdminSideBar';
import SuperAdminTopBar from '../../components/SuperAdminTopBar';

export default function SuperAdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Super Admin' };

  // Core system dashboard metrics state container
  const [stats, setStats] = useState({ totalQuestions: 0, testAttempts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSystemStatsSummary = async () => {
      try {
        // Dynamic fetch request tracking backend mock test configurations
        const response = await fetch(`${apiUrl}/superadmin/system-stats`);
        const data = await response.json();
        if (response.ok && data.success) {
          setStats(data.stats);
        }
      } catch (error) {
        console.error("Network synchronization issue compiling infrastructure stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSystemStatsSummary();
  }, []);

  const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'SA';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Replaced manual template code block with our centralized tracking sidebar layout */}
      {/* <SuperAdminSideBar /> */}

      <SuperAdminTopBar />
      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Top Navbar */}
        {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '13px', backgroundColor: '#dc2626' }}>
                {adminInitials}
              </div>
              <span className="fw-semibold text-dark me-2" style={{ fontSize: '14px' }}>{user.full_name}</span>
            </div>
          </div>
        </nav> */}

        {/* Master Console Grid Work Space Canvas */}
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '26px' }}>Root Infrastructure Console</h2>
            <p className="text-muted small m-0 mt-1">System Integrity Monitoring & Parameter Configuration</p>
          </div>

          {/* SECTION 1: NETWORK HEALTH BADGES INFRASTRUCTURE SHIELDS */}
          <div className="row g-3 mb-4 text-start">
            <div className="col-md-6">
              <div className="card p-3 border-0 bg-white shadow-sm border-start border-success border-4 rounded-3">
                <span className="text-muted small fw-bold tracking-wide font-monospace d-block mb-1" style={{ fontSize: '11px' }}>DATABASE CONNECTIVITY POOL</span>
                <h5 className="text-dark fw-bold m-0 d-flex align-items-center gap-2" style={{ fontSize: '16px' }}>
                  <span className="rounded-circle bg-success d-inline-block" style={{ width: '8px', height: '8px' }}></span>
                  Active Operational (Local MySQL)
                </h5>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card p-3 border-0 bg-white shadow-sm border-start border-primary border-4 rounded-3">
                <span className="text-muted small fw-bold tracking-wide font-monospace d-block mb-1" style={{ fontSize: '11px' }}>ENCRYPTION ENGINE STATUS</span>
                <h5 className="text-dark fw-bold m-0 d-flex align-items-center gap-2" style={{ fontSize: '16px' }}>
                  <span className="rounded-circle bg-primary d-inline-block" style={{ width: '8px', height: '8px' }}></span>
                  SSL Secure (Bcrypt & AES-256 Enabled)
                </h5>
              </div>
            </div>
          </div>

          {/* SECTION 2: APPLICATION RUNTIME SYSTEM SUMMARY TRACKING LEDGER */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">
            <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-4" style={{ fontSize: '12px', color: '#64748b' }}>
              Vetting Gateway Analytics Summary
            </h5>

            {loading ? (
              <div className="text-center py-4 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-danger"></span>Evaluating runtime data metrics lines...
              </div>
            ) : (
              <div className="row g-4">
                <div className="col-sm-6">
                  <div className="p-3 rounded-4 border border-light bg-light bg-opacity-50">
                    <span className="text-muted small d-block mb-1 fw-medium">Mock Test Bank Pool</span>
                    <h2 className="fw-bold text-dark m-0 d-flex align-items-baseline gap-1.5">
                      {stats.totalQuestions} <span className="text-muted fs-6 fw-normal">Active MCQ Fields</span>
                    </h2>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-4 border border-light bg-light bg-opacity-50">
                    <span className="text-muted small d-block mb-1 fw-medium">Total Evaluations Processed</span>
                    <h2 className="fw-bold text-dark m-0 d-flex align-items-baseline gap-1.5">
                      {stats.testAttempts} <span className="text-muted fs-6 fw-normal">Candidate Attempts Logged</span>
                    </h2>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}