import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL';
import AuthorityTopBar from '../../components/AuthorityTopBar';

export default function AuthorityDashboard() {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${apiUrl}/authority/pending-queue`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setCandidates(data.candidates);
      })
      .catch(err => console.error("Error connecting to authority pipeline:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AuthorityTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto' }}>
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#0f172a', fontSize: '26px' }}>Flag State Authorization Desk</h2>
            <p className="text-muted small m-0 mt-1">Review verified compliance packages and dispatch official endorsement letters.</p>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>Syncing live flag-state queue data entries...
              </div>
            ) : candidates.length === 0 ? (
              <div className="text-center py-5 text-muted small">No pending applications in your review grid cluster workspace.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="py-3 border-bottom ps-3">Reference ID</th>
                      <th className="py-3 border-bottom">Candidate Details</th>
                      <th className="py-3 border-bottom">Applying Certificate Rank</th>
                      <th className="py-3 border-bottom">Vetting Stage</th>
                      <th className="py-3 border-bottom text-center" style={{ width: '150px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map((cand) => {
                      const isCompleted = cand.stage === 'Issued & Finalized';
                      
                      return (
                        <tr key={cand.id} style={{ backgroundColor: isCompleted ? '#fafafa' : 'transparent' }}>
                          <td className="py-3 font-monospace fw-bold text-primary ps-3">#{cand.id}</td>
                          <td className="py-3">
                            <span className="fw-bold text-dark d-block" style={{ opacity: isCompleted ? 0.75 : 1 }}>{cand.name}</span>
                            <small className="text-muted d-block font-monospace">{cand.email}</small>
                          </td>
                          <td className="py-3 fw-semibold text-secondary">{cand.rank}</td>
                          <td className="py-3">
                            <span className="badge px-2.5 py-1.5 rounded-3 fw-bold" style={{ backgroundColor: `${cand.stageColor}15`, color: cand.stageColor, fontSize: '11.5px' }}>
                              <span className="d-inline-block rounded-circle me-1.5" style={{ width: '6px', height: '6px', backgroundColor: cand.stageColor }}></span>
                              {cand.stage}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <button 
                              type="button"
                              onClick={() => navigate(`/authority/review/${cand.id}`)}
                              className={`btn btn-sm px-3 rounded-3 fw-bold small text-dark shadow-none ${isCompleted ? 'btn-light border text-muted' : 'btn-primary text-white border-0'}`}
                              style={{ fontSize: '12px', backgroundColor: !isCompleted ? '#2563eb' : '' }}
                            >
                              {isCompleted ? 'View' : 'Open Workspace'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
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