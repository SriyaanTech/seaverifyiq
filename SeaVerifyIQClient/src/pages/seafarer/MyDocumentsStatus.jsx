import { useState, useEffect, useRef } from 'react';
import { apiUrl } from '../../../URL.js';
import SeafarerSideBar from '../../components/SeafarerSideBar';
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function MyDocumentsStatus() {
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'Seafarer' };

  // Core data hooks layout tracking states
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null); // Track file upload loading per row

  // New state hooks for Pre-Oral Assessment Mock Results
  const [mockResults, setMockResults] = useState(null);
  const [mockLoading, setMockLoading] = useState(true);

  // Re-upload element tracking reference anchors
  const fileInputRef = useRef(null);
  const [activeSelectAssetId, setActiveSelectAssetId] = useState(null);

  // Fetch Documents Roster
  const loadDocumentsRoster = async () => {
    try {
      const response = await fetch(`${apiUrl}/seafarer/documents-status/${user.id}`);
      const data = await response.json();
      if (response.ok && data.success) {
        setAssets(data.assets);
      }
    } catch (error) {
      console.error("Network drop syncing document auditing ledger rows:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Pre-Oral Assessment Mock Results
const loadMockResults = async () => {
  try {
    const response = await fetch(`${apiUrl}/seafarer/mock-results/${user.id}`);
    const data = await response.json();
    if (response.ok && data.success) {
      setMockResults(data.results || []); // Save array directly
    }
  } catch (error) {
    console.error("Network drop fetching pre-oral assessment rows:", error);
  } finally {
    setMockLoading(false);
  }
};

  useEffect(() => {
    if (user.id) {
      // Load both data sets simultaneously
      Promise.all([loadDocumentsRoster(), loadMockResults()]);
    } else {
      setLoading(false);
      setMockLoading(false);
    }
  }, [user.id]);

  // Triggers native window OS file selector anchor panel
  const handleTriggerReuploadInput = (assetId) => {
    setActiveSelectAssetId(assetId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Process the file payload streaming transaction down to server endpoints
  const handleFileSelectionChange = async (e) => {
    const targetFile = e.target.files[0];
    if (!targetFile || !activeSelectAssetId) return;

    setProcessingId(activeSelectAssetId);

    const formData = new FormData();
    formData.append('assetId', activeSelectAssetId);
    formData.append('documentFile', targetFile);

    try {
      const response = await fetch(`${apiUrl}/seafarer/reupload-asset`, {
        method: 'PUT',
        body: formData
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert("Replacement document submitted! Status reset to Pending.");
        await loadDocumentsRoster();
      } else {
        alert(data.error || "Failed delivering replacement file package.");
      }
    } catch (err) {
      console.error(err);
      alert("Network transmission drop during file replacement upload.");
    } finally {
      setProcessingId(null);
      setActiveSelectAssetId(null);
      e.target.value = ''; 
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Approved': 
      case 'Verified': 
      case 'Passed': 
        return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
      case 'Pending': 
        return 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
      case 'Rejected': 
      case 'Failed': 
        return 'bg-danger text-danger bg-opacity-10 border border-danger border-opacity-25';
      default: 
        return 'bg-light text-secondary border';
    }
  };

  const getStatusRowHighlight = (status) => {
    if (status === 'Rejected') return { backgroundColor: '#fff8f8' };
    return {};
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      <SeafarerTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Hidden Master File Input Connector Node */}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileSelectionChange}
          accept=".pdf,image/jpeg,image/png"
          style={{ display: 'none' }}
        />

        {/* Master Content Area */}
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Document Verification Status</h2>
            <p className="text-muted small m-0 mt-0.5">Track auditing logs, approval clearances, or reviewer corrections notes submitted by compliance desk administrators</p>
          </div>

          {/* ASSETS STATUS VERIFICATION GRID CARD */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-5">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>Compiling file audit histories tracker logs...
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="bg-transparent border-bottom pb-3 text-start">Document Type</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Upload Date</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Audit Status</th>
                      <th className="bg-transparent border-bottom pb-3 text-start" style={{ width: '450px' }}>Administrator Evaluation / Correction Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assets.length > 0 ? (
                      assets.map((asset) => {
                        const isRejected = asset.status === 'Rejected';
                        const isRowUploading = processingId === asset.id;

                        return (
                          <tr key={asset.id} style={getStatusRowHighlight(asset.status)}>
                            <td className="py-3.5 border-light text-start">
                              <div className="fw-bold text-dark">{asset.docType}</div>
                              {asset.docNum && (
                                <small className="text-muted d-block font-monospace mt-0.5" style={{ fontSize: '12px' }}>
                                  No: {asset.docNum} | Registry Issue: {asset.country || 'N/A'}
                                </small>
                              )}
                            </td>
                            <td className="py-3.5 border-light text-start text-secondary font-monospace" style={{ fontSize: '13px' }}>
                              {asset.uploadDate}
                            </td>
                            <td className="py-3.5 border-light text-start">
                              <div className="d-flex flex-column gap-2 align-items-start">
                                <span className={`badge px-2.5 py-1.5 rounded-3 fw-bold ${getStatusBadgeClass(asset.status)}`} style={{ fontSize: '11.5px' }}>
                                  {isRejected ? '● Rejected' : asset.status}
                                </span>
                                {isRejected && (
                                  <button
                                    type="button"
                                    disabled={isRowUploading}
                                    onClick={() => handleTriggerReuploadInput(asset.id)}
                                    className="btn btn-xs btn-outline-danger py-1 px-2.5 rounded-2 fw-semibold d-inline-flex align-items-center gap-1 shadow-none"
                                    style={{ fontSize: '11px', borderWidth: '1.5px' }}
                                  >
                                    {isRowUploading ? (
                                      <>
                                        <span className="spinner-border spinner-border-sm" style={{ width: '10px', height: '10px' }}></span> Replacing...
                                      </>
                                    ) : (
                                      <>
                                        <i className="bi bi-cloud-arrow-up-fill"></i> Re-upload File
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 border-light text-start">
                              {isRejected ? (
                                <div className="p-2.5 rounded-3 border border-danger border-opacity-10 text-danger" style={{ backgroundColor: '#fff5f5', fontSize: '13px', lineHeight: '1.4' }}>
                                  <strong className="d-block mb-0.5"><i className="bi bi-exclamation-triangle-fill me-1"></i> Correction Action Required:</strong>
                                  {asset.note || 'Document metadata details rejected. Please re-upload a clear compliance asset scan copy.'}
                                </div>
                              ) : (
                                <span className="text-muted small italic" style={{ fontStyle: asset.note ? 'normal' : 'italic' }}>
                                  {asset.note || '— Pending evaluation audit checks'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-5 text-muted small">
                          <i className="bi bi-folder-open d-block fs-2 mb-2 text-black-50 opacity-50"></i>
                          You have not uploaded scanning files to your application profile database folder yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PRE-ORAL ASSESSMENT RESULTS SECTION */}
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Pre-Oral Assessment - Results</h2>
            <p className="text-muted small m-0 mt-0.5">Review your performance data metric telemetry synchronized directly from the simulation exam engine</p>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            {mockLoading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>Retrieving performance scoring matrices...
              </div>
            ) : mockResults.length > 0 ? (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="bg-transparent border-bottom pb-3 text-start">Assessment Title</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Completion Date</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Scoring Metrics</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Performance Chart</th>
                      <th className="bg-transparent border-bottom pb-3 text-start">Outcome Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockResults.map((result, index) => {
                      const percentage = Math.round((result.score / result.total_questions) * 100) || 0;
                      
                      return (
                        <tr key={result.id || index}>
                          {/* ASSESSMENT TITLE */}
                          <td className="py-4 border-light text-start">
                            <div className="fw-bold text-dark">Pre-Oral Baseline Mock Assessment</div>
                            <small className="text-muted d-block mt-0.5" style={{ fontSize: '12px' }}>
                              Attempt #{mockResults.length - index} — Eligibility Check Simulator
                            </small>
                          </td>

                          {/* COMPLETION TIMESTAMP */}
                          <td className="py-4 border-light text-start text-secondary font-monospace" style={{ fontSize: '13px' }}>
                            {result.completed_at ? new Date(result.completed_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : '—'}
                          </td>

                          {/* RAW SCORE */}
                          <td className="py-4 border-light text-start fw-bold text-dark">
                            <span style={{ fontSize: '16px' }}>{result.score}</span> 
                            <span className="text-muted fw-normal" style={{ fontSize: '13px' }}> / {result.total_questions} Questions</span>
                          </td>

                          {/* VISUAL PROGRESS RATIO BAR */}
                          <td className="py-4 border-light text-start" style={{ width: '220px' }}>
                            <div>
                              <div className="d-flex justify-content-between mb-1 text-secondary font-monospace" style={{ fontSize: '11px' }}>
                                <span>Accuracy Ratio</span>
                                <span className="fw-bold">{percentage}%</span>
                              </div>
                              <div className="progress" style={{ height: '7px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                                <div 
                                  className="progress-bar bg-primary" 
                                  role="progressbar" 
                                  style={{ width: `${percentage}%`, borderRadius: '4px' }}
                                  aria-valuenow={percentage} 
                                  aria-valuemin="0" 
                                  aria-valuemax="100"
                                ></div>
                              </div>
                            </div>
                          </td>

                          {/* SYSTEM STATUS BADGE */}
                          <td className="py-4 border-light text-start">
                            <span className="badge bg-light text-secondary border px-2.5 py-1.5 rounded-3 fw-bold" style={{ fontSize: '11.5px' }}>
                              ● Evaluated
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              // Empty State UI
              <div className="text-center py-5 text-muted small">
                <i className="bi bi-clipboard-x d-block fs-2 mb-2 text-black-50 opacity-50"></i>
                No previous pre-oral mock evaluation records detected on file for your profile.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}