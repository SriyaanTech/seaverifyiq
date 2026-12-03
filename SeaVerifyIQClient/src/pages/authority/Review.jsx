import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL';
import AuthorityTopBar from '../../components/AuthorityTopBar';

export default function Review() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [isIssued, setIsIssued] = useState(false); // 🚀 NEW: State to track if issued in current session

  const fetchCandidateVettingTimeline = () => {
    fetch(`${apiUrl}/authority/candidate-details/${candidateId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCandidate(data.candidate);
          // Check if backend already indicates an issued status from previous operations
          if (data.candidate?.finance?.status === 'Issued' || data.candidate?.certIssued) {
            setIsIssued(true);
          }
        }
      })
      .catch(err => console.error("Error collecting full timeline streams:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCandidateVettingTimeline();
  }, [candidateId]);

  const handleIssueOfficialLetter = async () => {
    if (!window.confirm("Are you sure you want to authorize and issue this Certificate of Competency? This will sign the digital registry and notify the candidate.")) {
      return;
    }

    setIssuing(true);
    try {
      const response = await fetch(`${apiUrl}/authority/finalize-issuance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(`Success! Digital Certificate generated and dispatched to ${candidate.personal?.firstNames || 'Candidate'}.`);
        setIsIssued(true); // 🚀 THE FIX: Instantly toggles lock to true upon successful backend commit
        navigate('/authority/dashboard');
      } else {
        alert(data.error || 'Pipeline execution fault during digital signature generation.');
      }
    } catch (error) {
      console.error('Finalization handshake failed:', error);
      alert('Network transaction dropped signaling backend compilation service.');
    } finally {
      setIssuing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <AuthorityTopBar />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted small" style={{ paddingTop: '100px' }}>
          <span className="spinner-border spinner-border-sm me-2 text-primary"></span>Parsing full multi-role timeline data metrics channels...
        </div>
      </div>
    );
  }

const isOralExamCleared = () => {
    const examStatus = candidate.examinerOrals?.status?.toLowerCase();
    
    // 🚀 If the backend response says 'Issued', it's complete. Force false to instantly disable the submission action button!
    if (examStatus === 'issued') {
      return false; 
    }
    
    return examStatus === 'passed' || examStatus === 'confirmed';
  };
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AuthorityTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto' }}>
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          {/* Header Bar */}
          <div className="mb-5 d-flex justify-content-between align-items-center text-start">
            <div>
              <h2 className="fw-bold text-dark m-0" style={{ color: '#0f172a', fontSize: '24px' }}>Unified Lifecycle Workbench</h2>
              <p className="text-muted small m-0 mt-0.5">End-to-End Audit Tracking Trail — Profile Case Ref: #{candidateId}</p>
            </div>
            <button onClick={() => navigate('/authority/dashboard')} className="btn btn-sm btn-outline-secondary px-3 py-2 fw-bold rounded-3">
              <i className="bi bi-arrow-left me-1.5"></i> Close Workspace File
            </button>
          </div>

          <div className="d-flex flex-column gap-4 text-start small">

            {/* STAGE 1: CANDIDATE REGISTRATION AND FINANCIAL CHECKS */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                <h6 className="fw-bold m-0 text-primary uppercase"><i className="bi bi-person-fill-gear me-2"></i> STAGE 1 — Candidate File & Billing Data Logs</h6>
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1.5">Captured ✓</span>
              </div>
              <div className="row g-3 text-dark mb-4">
                <div className="col-md-4"><strong>Full Profile Heading:</strong> <span className="text-secondary">{candidate.personal?.title} {candidate.personal?.firstNames} {candidate.personal?.surname}</span></div>
                <div className="col-md-4"><strong>Identity Email:</strong> <span className="text-secondary">{candidate.email}</span></div>
                <div className="col-md-4"><strong>Birth parameters:</strong> <span className="text-secondary">{candidate.personal?.dob} ({candidate.personal?.sex})</span></div>
                <div className="col-md-4"><strong>Vessel Endorsement Class:</strong> <span className="text-primary fw-bold">{candidate.rank}</span></div>
                <div className="col-md-4"><strong>Transaction Code:</strong> <span className="text-secondary font-monospace">{candidate.finance?.transactionId || 'N/A'}</span></div>
                <div className="col-md-4"><strong>Surcharge Captured:</strong> <span className="text-success fw-bold">{candidate.finance?.amount || '$0.00'} ({candidate.finance?.status || 'Pending'})</span></div>
              </div>

              {/* Sea Service Voyage Logs */}
              <h6 className="fw-bold text-secondary mb-2.5" style={{ fontSize: '12px' }}>Itemized Discharge Voyage Declarations Data Table</h6>
              {!candidate.seaServiceLogs || candidate.seaServiceLogs.length === 0 ? (
                <div className="text-muted italic py-1">No marine service entries recorded under this application token profile.</div>
              ) : (
                <div className="table-responsive border rounded-3 bg-light bg-opacity-25">
                  <table className="table table-sm align-middle m-0" style={{ fontSize: '12.5px' }}>
                    <thead className="table-light text-muted">
                      <tr><th>Vessel Name</th><th>IMO</th><th>Type</th><th>GT</th><th>Voyage Type</th><th>Capacity Rank</th><th>Voyage Time boundaries</th></tr>
                    </thead>
                    <tbody>
                      {candidate.seaServiceLogs.map((log, idx) => (
                        <tr key={idx}>
                          <td className="fw-bold text-dark">{log.vessel}</td><td>{log.imo}</td><td>{log.type}</td><td>{log.gt}</td><td>{log.voyage}</td><td className="fw-medium text-secondary">{log.rank}</td><td className="font-monospace text-muted">{log.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* STAGE 2: SYSTEM ADMINISTRATIVE DOCUMENT CHECKS */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                <h6 className="fw-bold m-0 text-primary uppercase"><i className="bi bi-shield-check-fill me-2"></i> STAGE 2 — Admin Statutory Document Auditing</h6>
                <span className={`badge bg-${candidate.adminAudit?.status?.toLowerCase() === 'verified' ? 'success' : 'warning'} bg-opacity-10 text-${candidate.adminAudit?.status?.toLowerCase() === 'verified' ? 'success' : 'warning'} rounded-pill px-3 py-1.5`}>
                  {candidate.adminAudit?.status?.toUpperCase() || 'PENDING'}
                </span>
              </div>
              <p className="text-dark fw-medium mb-1">Audit Verification Findings Description:</p>
              <div className="p-3 bg-light bg-opacity-50 rounded-3 border-start border-4 border-info text-secondary font-monospace">
                "{candidate.adminAudit?.notes || 'No notations logged.'}"
              </div>
            </div>

            {/* STAGE 3: AUTOMATED MOCK QUIZ ENGINE CHECKS */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                <h6 className="fw-bold m-0 text-primary uppercase"><i className="bi bi-cpu-fill me-2"></i> STAGE 3 — Automated Mock Gate Barrier Eligibility</h6>
                <span className={`badge bg-${candidate.mockGate?.status === 'Passed' ? 'success' : 'danger'} bg-opacity-10 text-${candidate.mockGate?.status === 'Passed' ? 'success' : 'danger'} rounded-pill px-3 py-1.5`}>
                  {candidate.mockGate ? candidate.mockGate.status.toUpperCase() : 'NO ATTEMPT'}
                </span>
              </div>
              {candidate.mockGate ? (
                <div className="row g-3 text-dark">
                  <div className="col-sm-4"><strong>Verified Score Breakdown:</strong> <span className="text-primary font-monospace fw-bold">{candidate.mockGate.scoreText} Questions Correct</span></div>
                  <div className="col-sm-4"><strong>Gate Evaluation Status:</strong> <span className="text-success fw-bold">✓ Validation Passed</span></div>
                  <div className="col-sm-4"><strong>Timestamp Log Entry:</strong> <span className="text-secondary font-monospace">{candidate.mockGate.date}</span></div>
                </div>
              ) : (
                <p className="text-muted m-0 italic">Candidate has not logged an attempt on the mandatory multi-choice question module parameters sets yet.</p>
              )}
            </div>

            {/* STAGE 4: CHIEF EXAMINER LIVE ORALS TRACKING TIMELINE */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                <h6 className="fw-bold m-0 text-primary uppercase"><i className="bi bi-camera-video-fill me-2"></i> STAGE 4 — Chief Examiner Oral Assessment Orals</h6>
                <span className={`badge bg-${isIssued ? 'success' : isOralExamCleared() ? 'primary' : 'warning'} bg-opacity-10 text-${isIssued ? 'success' : isOralExamCleared() ? 'primary' : 'warning'} rounded-pill px-3 py-1.5`}>
                  {isIssued ? 'DISPATCHED' : candidate.examinerOrals ? candidate.examinerOrals.status.toUpperCase() : 'PENDING'}
                </span>
              </div>
              {candidate.examinerOrals ? (
                <div>
                  <div className="row g-3 text-dark mb-3">
                    <div className="col-md-4"><strong>Claimed Scheduled Slot:</strong> <span className="text-secondary font-monospace">{candidate.examinerOrals.scheduledSlot}</span></div>
                    <div className="col-md-4"><strong>Conference Room Link:</strong> <a href={candidate.examinerOrals.meetingLink} target="_blank" rel="noreferrer" className="text-truncate d-inline-block text-decoration-none" style={{ maxWidth: '200px' }}>{candidate.examinerOrals.meetingLink}</a></div>
                  </div>
                  <p className="text-dark fw-medium mb-1">Examiner Form Assessment Remarks Log:</p>
                  <div className="p-3 bg-light bg-opacity-50 rounded-3 border-start border-4 border-primary text-secondary font-monospace">
                    "{candidate.examinerOrals.findings}"
                  </div>
                </div>
              ) : (
                <p className="text-muted m-0 italic">Oral evaluation interview parameters are completely pending slot selection checkpoints allocation limits line blocks.</p>
              )}
            </div>

            {/* MASTER AUTHORITY CONTROL SIGN OFF BUTTON MODULE */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white d-flex flex-row align-items-center justify-content-between flex-wrap gap-3 mt-2" style={{ borderTop: '4px solid #2563eb' }}>
              <div>
                <h6 className="fw-bold text-dark m-0" style={{ fontSize: '15px' }}>Authorize Flag State Certification Protocol</h6>
                <p className="text-muted small m-0 mt-0.5">Authorize command lines execution to generate, sign, and store the digital license endorsement certificate document outputs.</p>
              </div>
              
              {/* 🚀 FIXED BUTTON LOGIC MATRIX: Hard disabled if isIssued evaluates to true */}
              <button 
                type="button"
                disabled={issuing || isIssued || !isOralExamCleared()}
                onClick={handleIssueOfficialLetter}
                className="btn px-4 py-2.5 fw-bold text-white shadow rounded-3 border-0"
                style={{ 
                  backgroundColor: isIssued ? '#16a34a' : '#2563eb', 
                  opacity: (issuing || isIssued || !isOralExamCleared()) ? 0.7 : 1, 
                  cursor: (issuing || isIssued || !isOralExamCleared()) ? 'not-allowed' : 'pointer' 
                }}
              >
                {issuing ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span>Compiling Cert Hashes...</>
                ) : isIssued ? (
                  '✓ Endorsement Certificate Dispatched'
                ) : !isOralExamCleared() ? (
                  '🚫 Awaiting Examiner Orals Pass'
                ) : (
                  '✓ Sign Off & Issue Flag State Endorsement Letter'
                )}
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}