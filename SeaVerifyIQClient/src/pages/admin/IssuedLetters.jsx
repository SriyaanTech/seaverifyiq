import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminIssuedLetters() {
  const [issuedLetters, setIssuedLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);

  const fetchIssuedLettersRegistry = async () => {
    try {
      const response = await fetch(`${apiUrl}/admin/issued-letters-list`);
      const data = await response.json();
      
      if (response.ok && data.success) {
        setIssuedLetters(data.issuedLetters);
      } else {
        console.error("Failed pulling certificates database row records.");
      }
    } catch (error) {
      console.error("Network synchronization drop fetching letters ledger:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssuedLettersRegistry();
  }, []);

  // MASTER HANDLER: APPROVE & DISPATCH TO FLAG STATE AUTHORITY VIA BACKEND
  const handleApproveAndNotifyAuthority = async (examId, candidateName) => {
    if (!window.confirm(`Are you sure you want to approve ${candidateName}'s profile and notify Flag State Authority for final endorsement issuance?`)) {
      return;
    }

    setSubmittingId(examId);
    try {
      const response = await fetch(`${apiUrl}/admin/approve-and-notify-authority`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(`Success! File verified. Notification dispatched to Flag State Authority for ${candidateName}.`);
        // Hot reload the list to reflect status updates
        await fetchIssuedLettersRegistry();
      } else {
        alert(data.error || 'Pipeline execution error during authority dispatch.');
      }
    } catch (error) {
      console.error('Failed processing admin approval notification:', error);
      alert('Network transaction drop signaling backend service.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Main Content Workspace */}
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          {/* Header */}
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>
              Certification Issuance Gateway
            </h2>
            <p className="text-muted small m-0 mt-0.5">
              Review candidates who successfully passed Chief Examiner Orals and dispatch files to the Flag State Authority Desk.
            </p>
          </div>

          {/* Table Container Card */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>
                Compiling pending oral examination clearance logs...
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0 text-start" style={{ fontSize: '14px' }}>
                  
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="bg-transparent border-bottom pb-3">Exam Ref</th>
                      <th className="bg-transparent border-bottom pb-3">Candidate</th>
                      <th className="bg-transparent border-bottom pb-3">Rank / Capacity Class</th>
                      <th className="bg-transparent border-bottom pb-3">Orals Cleared Date</th>
                      <th className="bg-transparent border-bottom pb-3">Workflow Status</th>
                      <th className="bg-transparent border-bottom pb-3 text-center" style={{ width: '210px' }}>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {issuedLetters.length > 0 ? (
                      issuedLetters.map((letter) => {
                        const isSentToAuthority = letter.status === 'Confirmed' || letter.status === 'Issued';
                        
                        return (
                          <tr key={letter.id}>
                            <td className="py-3.5 border-light text-dark fw-bold font-monospace" style={{ fontSize: '13px' }}>
                              #EXM-{letter.id}
                            </td>

                            <td className="py-3.5 border-light text-dark fw-semibold">
                              {letter.candidate}
                              <span className="d-block text-muted small fw-normal font-monospace">{letter.email}</span>
                            </td>

                            <td className="py-3.5 border-light text-secondary fw-medium">
                              {letter.rank}
                            </td>

                            <td className="py-3.5 border-light text-muted font-monospace" style={{ fontSize: '13px' }}>
                              {letter.issueDate}
                            </td>

                            <td className="py-3.5 border-light">
                              <span className={`badge px-2.5 py-1.5 rounded-pill ${isSentToAuthority ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning-emphasis'}`}>
                                <i className={`bi ${isSentToAuthority ? 'bi-send-check-fill' : 'bi-hourglass-split'} me-1`}></i>
                                {isSentToAuthority ? 'Sent to Authority' : 'Awaiting Admin Action'}
                              </span>
                            </td>

                            <td className="py-3.5 border-light text-center">
                              <button
                                type="button"
                                disabled={isSentToAuthority || submittingId === letter.id}
                                onClick={() => handleApproveAndNotifyAuthority(letter.id, letter.candidate)}
                                className={`btn btn-sm px-3 py-1.5 rounded-3 fw-bold w-100 ${isSentToAuthority ? 'btn-light border text-muted' : 'btn-primary text-white border-0 shadow-sm'}`}
                                style={{ fontSize: '12.5px', backgroundColor: !isSentToAuthority ? '#2563eb' : '' }}
                              >
                                {submittingId === letter.id ? (
                                  <><span className="spinner-border spinner-border-sm me-1"></span>Signaling...</>
                                ) : isSentToAuthority ? (
                                  'Passed to Authority ✓'
                                ) : (
                                  'Approve & Notify Authority'
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5 text-muted small">
                          <i className="bi bi-file-earmark-x d-block fs-2 mb-2 text-black-50 opacity-50"></i>
                          No candidates found matching the target 'Passed' oral examination status values.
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