import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import SideBar from '../../components/SeafarerSideBar.jsx';

export default function MyLetter() {
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'Seafarer' };

  // Core loading and visibility hook states
  const [loading, setLoading] = useState(true);
  const [letterData, setLetterData] = useState(null); // Holds database record object if issued
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!user.id) {
      setLoading(false);
      return;
    }

    const checkIssuedLetterContext = async () => {
      try {
        const response = await fetch(`${apiUrl}/seafarer/my-issued-letter/${user.id}`);
        const data = await response.json();
        
        if (response.ok && data.success) {
          setLetterData(data.letter);
        }
      } catch (err) {
        console.error("Network synchronization drop verifying certificate logs:", err);
      } finally {
        setLoading(false);
      }
    };

    checkIssuedLetterContext();
  }, [user.id]);

  const handleDownloadPDF = () => {
    if (!letterData?.letterId) return;

    setDownloading(true);
    // Connects straight to your core dynamic PDF generation asset download stream
    const downloadEndpointUrl = `${apiUrl}/admin/download-certificate/${letterData.letterId}`;
    
    console.log("Streaming clearance document PDF from:", downloadEndpointUrl);
    window.location.href = downloadEndpointUrl;
    
    setTimeout(() => setDownloading(false), 2000);
  };

  const avatarInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2) : 'JD';

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <SideBar/>

      {/* Main Console Layout Content Window */}
      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Top Header Row Panel Profile Line */}
        <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '14px' }}>
                {avatarInitials}
              </div>
              <span className="fw-semibold text-dark">{user.full_name}</span>
            </div>
          </div>
        </nav>

        {/* Outer Workspace Wrapper */}
        <div className="p-4 mx-auto w-100 flex-grow-1 d-flex flex-column" style={{ maxWidth: '1200px' }}>
          
          {/* Section Titles Block */}
          <div className="mb-3 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b' }}>My Letter</h2>
            <p className="text-muted small m-0">Letter of Successful Completion and Passing Oral Examination</p>
          </div>

          {loading ? (
            <div className="text-center py-5 text-muted small bg-white rounded-4 shadow-sm flex-grow-1 d-flex align-items-center justify-content-center">
              <div>
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>
                <span>Verifying certificate tracking ledger indexes...</span>
              </div>
            </div>
          ) : letterData ? (
            <>
              {/* TOP CELEBRATORY BANNER CARD */}
              <div className="card border-0 shadow-sm p-4 rounded-4 text-white mb-4 text-start" style={{ backgroundColor: '#0f172a' }}>
                <div className="d-flex align-items-center gap-4">
                  <div className="bg-warning bg-opacity-10 rounded-circle p-3 d-flex align-items-center justify-content-center border border-warning border-opacity-25" style={{ minWidth: '70px', height: '70px' }}>
                    <i className="bi bi-trophy-fill text-warning fs-1"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold m-0" style={{ fontSize: '20px' }}>Oral Examination Passed!</h4>
                    <p className="small my-1.5" style={{ color: '#94a3b8' }}>
                      Congratulations, {letterData.candidate} — your official clearance and compliance tracks are complete.
                    </p>
                    <div className="d-flex gap-2 flex-wrap mt-2">
                      <span className="badge bg-secondary bg-opacity-50 border border-secondary px-2.5 py-1.5 small fw-medium text-white">
                        <i className="bi bi-person-workspace me-1.5"></i>{letterData.rank}
                      </span>
                      <span className="badge bg-secondary bg-opacity-50 border border-secondary px-2.5 py-1.5 small fw-medium text-white">
                        <i className="bi bi-calendar3 me-1.5"></i>{letterData.issueDateLabel}
                      </span>
                      <span className="badge bg-success px-2.5 py-1.5 small fw-bold tracking-wider text-uppercase">● Verified Pass</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VIEWPORT CANVAS PANEL DISPLAY CARD */}
              <div className="card border-0 shadow-sm p-4 rounded-4 bg-white flex-grow-1 d-flex flex-column mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2 text-start">
                  <div>
                    <h5 className="fw-bold text-dark m-0 d-flex align-items-center" style={{ fontSize: '15px' }}>
                      <i className="bi bi-file-earmark-check-fill text-success me-2"></i> Official Letter
                    </h5>
                    <small className="text-muted" style={{ fontSize: '12px' }}>Issued through {letterData.authority}</small>
                  </div>
                  <span className="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1.5 rounded-3 fw-bold small">Official ✓</span>
                </div>

                {/* Sub-Bar Container Header */}
                <div className="px-3 py-2 d-flex justify-content-between align-items-center text-white rounded-top" style={{ backgroundColor: '#0f172a', fontSize: '13px' }}>
                  <span className="d-flex align-items-center gap-2 small"><i className="bi bi-filetype-pdf text-danger fs-5"></i> Letter of Successful Completion</span>
                  <button 
                    onClick={handleDownloadPDF} 
                    disabled={downloading}
                    className="btn btn-sm btn-success d-flex align-items-center gap-1 px-3 py-1 fw-semibold shadow-none border-0"
                    style={{ backgroundColor: '#22c55e', fontSize: '12px' }}
                  >
                    <i className="bi bi-cloud-arrow-down-fill"></i> {downloading ? 'Processing...' : 'Download PDF'}
                  </button>
                </div>

                {/* DYNAMIC DOCUMENT PAPER CORE VIEWPORT PREVIEW CANVAS */}
                <div className="flex-grow-1 border border-top-0 border-light-subtle rounded-bottom p-5 d-flex flex-column align-items-center text-center justify-content-start print-area" style={{ backgroundColor: '#cbd5e1', overflowY: 'auto', minHeight: '350px' }}>
                  <div className="bg-white p-5 shadow-sm text-dark text-start rounded-1 mx-auto" style={{ width: '100%', maxWidth: '750px', minHeight: '500px', fontFamily: 'Times New Roman, serif' }}>
                    <div className="text-center mb-4">
                      <h4 className="fw-bold m-0 text-uppercase" style={{ color: '#1e3a8a', letterSpacing: '0.5px' }}>{letterData.authority}</h4>
                      <small className="text-muted text-uppercase tracking-widest fw-semibold" style={{ fontSize: '10px' }}>Flag State Board Administration Division</small>
                      <hr className="my-2" style={{ borderTop: '2px double #1e3a8a' }} />
                    </div>

                    <div className="d-flex justify-content-between small text-muted mb-4">
                      <span>Ref No: {letterData.certNo}</span>
                      <span>Date: {letterData.issueDateLabel}</span>
                    </div>

                    <h5 className="fw-bold text-center text-uppercase mb-4" style={{ fontSize: '16px', textDecoration: 'underline' }}>Letter of Successful Oral Examination Completion</h5>

                    <p className="mb-3" style={{ lineHeight: '1.6' }}>To Whom It May Concern,</p>
                    <p className="mb-3" style={{ lineHeight: '1.6', textIndent: '40px' }}>
                      This official statutory validation letter serves to verify that Candidate <strong>{letterData.candidate}</strong> has successfully completed the required structured evaluation benchmarks for the competency tier assignment matching the capacity of <strong>{letterData.rank}</strong>.
                    </p>
                    <p className="mb-3" style={{ lineHeight: '1.6', textIndent: '40px' }}>
                      The candidate sat for the online remote assessment board panel matching STCW criteria frameworks and achieved an aggregate passing grade metric matching central evaluation clearance levels. 
                    </p>
                    <p className="mb-4 font-italic text-muted small" style={{ lineHeight: '1.6', textIndent: '40px' }}>
                      Board Assessor Remarks: "{letterData.remarks}"
                    </p>

                    <div className="mt-5 d-flex justify-content-between align-items-end pt-4">
                      <div className="text-center opacity-75" style={{ fontSize: '11px' }}>
                        <i className="bi bi-qr-code fs-1 d-block mb-1 text-dark"></i>
                        <span>Secure Register Token</span>
                      </div>
                      <div className="text-center">
                        <div className="border-top border-dark mx-auto pt-1" style={{ width: '180px' }}>
                          <span className="fw-bold small d-block">{letterData.examiner}</span>
                          <small className="text-muted d-block" style={{ fontSize: '11px' }}>Chief Board Assessor</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </>
          ) : (
            /* LOCKED EMPTY STATE PLACEHOLDER OVERLAY */
            <div className="card border-0 shadow-sm p-5 text-center bg-white rounded-4 flex-grow-1 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '400px' }}>
              <i className="bi bi-lock-fill text-muted display-4 mb-3" style={{ color: '#94a3b8' }}></i>
              <h5 className="fw-bold text-dark">Result Documents Awaiting Verification</h5>
              <p className="text-muted small m-0 max-w-md mx-auto" style={{ maxWidth: '450px' }}>
                Your official completion letter has not been generated yet. Your documentation will unlock here automatically as soon as your board examiner confirms your grade results and issues your clearance document.
              </p>
            </div>
          )}

        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; height: auto; background: white !important; padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}