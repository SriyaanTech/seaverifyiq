import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';
import AdminSideBar from '../../components/AdminSideBar';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminCandidates() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

  // Live Candidate List and Loader States
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all registered seafarers from the backend on mount
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        // Aligned perfectly to request metrics cleanly from admin sub-router path mappings
        const response = await fetch(`${apiUrl}/admin/candidates-list`);
        const data = await response.json();
        
        if (response.ok && data.success) {
          setCandidates(data.candidates);
        } else {
          console.error("Failed to parse candidate roster from endpoint.");
        }
      } catch (error) {
        console.error("Network error sync with backend roster:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  // --- Dynamic Color Token Evaluators matching screenshot styles ---
  const getProfileBadgeClass = (status) => {
    switch(status) {
      case 'Verified': return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
      case 'Pending': return 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
      case 'Rejected': return 'bg-danger text-danger bg-opacity-10 border border-danger border-opacity-25';
      default: return 'bg-light text-secondary border';
    }
  };

  const getDocsBadgeClass = (docsStatus) => {
    if (!docsStatus || docsStatus === 'Not Submitted') return 'bg-light text-secondary border';
    if (docsStatus === 'All Approved') return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
    if (docsStatus.includes('Pending') || docsStatus === 'Under Review') return 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
    return 'bg-light text-secondary border border-light-subtle';
  };

  const getExamBadgeClass = (examStatus) => {
    switch(examStatus) {
      case 'Completed': return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
      case 'Scheduled': return 'bg-primary text-primary bg-opacity-10 border border-primary border-opacity-25';
      case 'N/A': return 'bg-light text-black-50 border-0 text-opacity-50';
      default: return 'bg-light text-secondary border border-light-subtle';
    }
  };

  // Helper utility to generate unique contrasting color groups for avatar initials
  const getAvatarStyle = (index) => {
    const colors = [
      { bg: '#eff6ff', txt: '#1d4ed8' }, // Blue
      { bg: '#ecfdf5', txt: '#047857' }, // Green
      { bg: '#fef3c7', txt: '#b45309' }, // Amber
      { bg: '#f5f3ff', txt: '#6d28d9' }, // Purple
      { bg: '#fef2f2', txt: '#b91c1c' }  // Red
    ];
    const picked = colors[index % colors.length];
    return { backgroundColor: picked.bg, color: picked.txt, width: '40px', height: '40px', fontSize: '13px' };
  };

  const handleViewCandidate = (id) => {
    navigate(`/admin/doc-review/${id}`);
  };

  const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2) : 'AD';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* <AdminSideBar /> */}
      <AdminTopBar />


      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Top Navbar Row */}
        {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '13px', backgroundColor: '#6366f1' }}>
                {adminInitials}
              </div>
              <span className="fw-semibold text-dark me-2" style={{ fontSize: '14px' }}>{user.full_name}</span>
            </div>
          </div>
        </nav> */}

        {/* Master Content Pane Viewport */}
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          <div className="mb-4">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Candidates</h2>
            <p className="text-muted small m-0 mt-0.5">Click View to review a candidate's full profile, documents, exam and letter</p>
          </div>

          {/* MAIN WHITE COMPLIANCE ROSTER CARD BLOCK */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Loading seafarers database roster...
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="bg-transparent border-bottom pb-3">Name</th>
                      <th className="bg-transparent border-bottom pb-3">Rank</th>
                      <th className="bg-transparent border-bottom pb-3">Country</th>
                      <th className="bg-transparent border-bottom pb-3">Registered</th>
                      <th className="bg-transparent border-bottom pb-3">Profile Status</th>
                      <th className="bg-transparent border-bottom pb-3">Docs</th>
                      <th className="bg-transparent border-bottom pb-3">Exam</th>
                      <th className="bg-transparent border-bottom pb-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.length > 0 ? (
                      candidates.map((cand, idx) => {
                        const initials = cand.name ? cand.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'JD';
                        
                        return (
                          <tr key={cand.id}>
                            {/* Column 1: Profile Badge and Meta */}
                            <td className="py-3.5 border-light">
                              <div className="d-flex align-items-center">
                                <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold me-3 shadow-sm" style={getAvatarStyle(idx)}>
                                  {initials}
                                </div>
                                <div>
                                  <div className="fw-semibold text-dark" style={{ fontSize: '14px' }}>{cand.name}</div>
                                  <small className="text-muted" style={{ fontSize: '12px' }}>{cand.email}</small>
                                </div>
                              </div>
                            </td>

                            {/* Column 2: Rank */}
                            <td className="py-3.5 border-light text-dark fw-medium">{cand.rank || 'Not Selected'}</td>

                            {/* Column 3: Flag Country Label */}
                            <td className="py-3.5 border-light text-dark">
                              <span className="me-1.5">{cand.flag || '🌐'}</span>{cand.country || 'N/A'}
                            </td>

                            {/* Column 4: Timeline Entry Date */}
                            <td className="py-3.5 border-light text-muted">{cand.regDate}</td>

                            {/* Column 5: Profile Status */}
                            <td className="py-3.5 border-light">
                              <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getProfileBadgeClass(cand.profileStatus)}`} style={{ fontSize: '12px' }}>
                                {cand.profileStatus || 'Pending'}
                              </span>
                            </td>

                            {/* Column 6: Document Ratio */}
                            <td className="py-3.5 border-light">
                              <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getDocsBadgeClass(cand.docs)}`} style={{ fontSize: '12px' }}>
                                {cand.docs}
                              </span>
                            </td>

                            {/* Column 7: Exam Status */}
                            <td className="py-3.5 border-light">
                              <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getExamBadgeClass(cand.exam)}`} style={{ fontSize: '12px' }}>
                                {cand.exam}
                              </span>
                            </td>

                            {/* Column 8: Action Trigger */}
                            <td className="py-3.5 border-light text-center">
                              <button 
                                type="button" 
                                onClick={() => handleViewCandidate(cand.id)}
                                className="btn btn-sm btn-outline-primary px-3 py-1.5 rounded-3 fw-semibold shadow-none"
                                style={{ fontSize: '13px', borderWidth: '1.5px' }}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="8" className="text-center py-4 text-muted small">
                          No candidate records found in the database.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}