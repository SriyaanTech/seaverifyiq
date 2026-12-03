import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminOverview() {
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

  // LIVE METRICS STATE 
  const [metrics, setMetrics] = useState({
    totalCandidates: 0,
    pendingVerification: 0,
    examsThisMonth: 0,
    totalRevenue: 0 
  });

  // UNIFIED MANIFEST STATE
  const [manifest, setManifest] = useState([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [candidateRes, examRes, paymentRes] = await Promise.all([
        fetch(`${apiUrl}/admin/candidates-list`),
        fetch(`${apiUrl}/admin/exam-schedules`),
        fetch(`${apiUrl}/admin/payments-ledger`) 
      ]);

      let candidateData = candidateRes.ok ? await candidateRes.json() : {};
      let examData = examRes.ok ? await examRes.json() : {};
      let paymentData = paymentRes.ok ? await paymentRes.json() : {};

      const candidates = candidateData.candidates || [];
      const schedules = examData.schedules || [];
      const payments = paymentData.payments || [];

      // CALCULATE METRICS
      const totalCandidates = candidates.length;
      const pendingVerification = candidates.filter(c => c.profileStatus === 'Pending' || c.profileStatus === 'Review needed').length;
      
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const examsThisMonth = schedules.filter(schedule => {
        if (!schedule.dateTime) return false;
        const examDate = new Date(schedule.dateTime);
        return examDate.getMonth() === currentMonth && examDate.getFullYear() === currentYear;
      }).length;

      // SUM REVENUE (Approved, success, Captured)
      const totalRevenue = payments
        .filter(p => p.status === 'Approved' || p.status === 'success' || p.status === 'Captured')
        .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

      setMetrics({
        totalCandidates,
        pendingVerification,
        examsThisMonth,
        totalRevenue
      });

      // 🔄 MAP AND COMBINE DATA: Merge payment stats into candidate profiles
      const combinedManifest = candidates.map(candidate => {
        // Locate matching payment token line item context records
        const matchPayment = payments.find(p => p.email === candidate.email);
        return {
          id: candidate.id,
          name: candidate.name || 'Seafarer Member',
          email: candidate.email,
          rank: candidate.rank || 'Not Selected',
          docStatus: candidate.profileStatus || 'Pending',
          paymentId: matchPayment ? matchPayment.payment_id : 'No Intent Generated',
          paymentStatus: matchPayment ? matchPayment.status : 'Unpaid',
          amount: matchPayment ? matchPayment.amount : 0,
          date: candidate.regDate || matchPayment?.created_at || 'Recently'
        };
      });

      setManifest(combinedManifest);
    } catch (err) {
      console.error('Unified dashboard mapping failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // BADGE CLASS GENERATOR
  const getBadgeClass = (type, value) => {
    if (type === 'document') {
      switch (value) {
        case 'Pending':
        case 'Review needed':
          return 'bg-warning-subtle text-warning border border-warning-subtle';
        case 'Verified':
        case 'Approved':
          return 'bg-success-subtle text-success border border-success-subtle';
        case 'Rejected':
          return 'bg-danger-subtle text-danger border border-danger-subtle';
        default:
          return 'bg-light text-secondary border';
      }
    } else {
      // Payment Badge Colors Matrix
      switch (value) {
        case 'Approved':
        case 'Captured':
        case 'success':
          return 'bg-success text-white px-2.5 py-1 rounded-pill small fw-bold';
        case 'Unpaid':
        case 'requires_payment_method':
          return 'bg-danger-subtle text-danger border border-danger-subtle';
        default:
          return 'bg-light text-secondary border';
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          {/* HEADER */}
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Admin Overview</h2>
            <p className="text-muted small m-0 mt-0.5">Platform-wide live metrics & consolidated system logs matrix</p>
          </div>

          {/* METRIC CARDS ROW GRID */}
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card h-100 border-0 shadow-sm bg-white rounded-4 p-4 text-start">
                <small className="text-uppercase text-muted fw-bold" style={{ fontSize: '11px' }}>Total Candidates</small>
                <h2 className="fw-bold my-2 text-dark" style={{ fontSize: '28px' }}>{metrics.totalCandidates}</h2>
                <div><span className="badge bg-primary-subtle text-primary px-2 py-1 rounded-pill small fw-semibold">Registered</span></div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card h-100 border-0 shadow-sm bg-white rounded-4 p-4 text-start">
                <small className="text-uppercase text-muted fw-bold" style={{ fontSize: '11px' }}>Pending Profile Checks</small>
                <h2 className="fw-bold my-2 text-dark" style={{ fontSize: '28px' }}>{metrics.pendingVerification}</h2>
                <div><span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill small fw-semibold">Action needed</span></div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card h-100 border-0 shadow-sm bg-white rounded-4 p-4 text-start">
                <small className="text-uppercase text-muted fw-bold" style={{ fontSize: '11px' }}>Active Exams</small>
                <h2 className="fw-bold my-2 text-dark" style={{ fontSize: '28px' }}>{metrics.examsThisMonth}</h2>
                <div><span className="badge bg-primary-subtle text-primary px-2 py-1 rounded-pill small fw-semibold">Active This Month</span></div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card h-100 border-0 shadow-sm rounded-4 p-4 text-white text-start" style={{ backgroundColor: '#0f172a' }}>
                <small className="text-uppercase text-white-50 fw-bold" style={{ fontSize: '11px' }}>Total Stripe Revenue</small>
                <h2 className="fw-bold my-2" style={{ fontSize: '28px', color: '#38bdf8' }}>
                  ${Number(metrics.totalRevenue).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </h2>
                <div><span className="badge bg-info-subtle text-info px-2 py-1 rounded-pill small fw-semibold">Live Cleaned</span></div>
              </div>
            </div>
          </div>

          {/* COMBINED COMPREHENSIVE MANIFEST LEDGER CARD */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">
            <h5 className="fw-bold text-dark mb-4" style={{ fontSize: '16px' }}>
              <i className="bi bi-file-earmark-person-fill text-primary me-2"></i>Global Seafarer Application & Settlement Manifest
            </h5>
            
            <div className="table-responsive">
              <table className="table align-middle m-0" style={{ fontSize: '13.5px' }}>
                <thead className="table-light text-uppercase text-muted" style={{ fontSize: '10.5px', letterSpacing: '0.5px' }}>
                  <tr>
                    <th className="py-3 ps-3">Seafarer Context</th>
                    <th className="py-3">Applied Endorsement Tier</th>
                    <th className="py-3 text-center">Document Status</th>
                    <th className="py-3">Stripe Tracking Reference</th>
                    <th className="py-3 text-center">Payment Status</th>
                    <th className="py-3 text-end pe-3">Fees Clear</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="text-center py-4">Compiling master system indices...</td></tr>
                  ) : manifest.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-4 text-muted">No candidate files located inside database logs.</td></tr>
                  ) : (
                    manifest.map((row, i) => (
                      <tr key={i}>
                        {/* Seafarer Core Metadata Identification */}
                        <td className="py-3 ps-3">
                          <span className="fw-bold text-dark d-block">{row.name}</span>
                          <small className="text-muted font-monospace">{row.email}</small>
                        </td>
                        
                        {/* Selected Endorsement Rank Tier */}
                        <td className="py-3 fw-medium text-secondary">{row.rank}</td>
                        
                        {/* Application Document Verification Standing */}
                        <td className="py-3 text-center">
                          <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getBadgeClass('document', row.docStatus)}`}>
                            {row.docStatus}
                          </span>
                        </td>
                        
                        {/* Raw Stripe Transaction Hash String Token */}
                        <td className="py-3 font-monospace text-muted small">{row.paymentId}</td>
                        
                        {/* Upfront Financial Authorization Status Badge */}
                        <td className="py-3 text-center">
                          <span className={getBadgeClass('payment', row.paymentStatus)} style={{ padding: '0.25rem 0.75rem' }}>
                            {row.paymentStatus === 'Approved' || row.paymentStatus === 'Captured' || row.paymentStatus === 'success' ? 'Paid' : row.paymentStatus}
                          </span>
                        </td>
                        
                        {/* Absolute Settlement Balance Format */}
                        <td className="py-3 text-end fw-bold text-dark pe-3">
                          {row.amount > 0 ? `$${Number(row.amount).toFixed(2)}` : '--'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}