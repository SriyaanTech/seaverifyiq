import React, { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL';
import AuthorityTopBar from '../../components/AuthorityTopBar';

const IssuedCertificates = () => {
  const [archivedCertificates, setArchivedCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  // FETCH METHOD: Direct call to Authority's secure record list
  const fetchAuthorizedCertificatesRegistry = async () => {
    try {
      const response = await fetch(`${apiUrl}/authority/issued-letters-list`);
      const data = await response.json();
      
      if (response.ok && data.success) {
        setArchivedCertificates(data.issuedLetters);
      } else {
        console.error("Failed pulling certificates from authority records ledger.");
      }
    } catch (error) {
      console.error("Network synchronization drop fetching letters ledger:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthorizedCertificatesRegistry();
  }, []);

  // DOWNLOAD HANDLER: Target the authority download stream endpoint
  const handleDownloadCertificateFile = async (letterId, certNo) => {
    setDownloadingId(letterId);
    try {
      const response = await fetch(`${apiUrl}/authority/download-certificate/${letterId}`);

      if (!response.ok) {
        throw new Error('Failed to resolve system file descriptor path location stream.');
      }

      const binaryFileBlob = await response.blob();
      const clientSideObjectURL = window.URL.createObjectURL(binaryFileBlob);

      const temporalHiddenLink = document.createElement('a');
      temporalHiddenLink.href = clientSideObjectURL;
      temporalHiddenLink.download = `${certNo}.pdf`;

      document.body.appendChild(temporalHiddenLink);
      temporalHiddenLink.click();

      temporalHiddenLink.remove();
      window.URL.revokeObjectURL(clientSideObjectURL);
    } catch (error) {
      console.error('File stream compilation drop inside client runtime environment:', error);
      alert('Unable to extract raw credential document from server disk storage.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AuthorityTopBar />
      
      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto' }}>
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          {/* Section Brand Header */}
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#0f172a', fontSize: '26px' }}>Issued Certificate Archives</h2>
            <p className="text-muted small m-0 mt-1">Historically compiled and authorized flag state endorsement clearances ledger tracking registry nodes.</p>
          </div>

          {/* SYSTEM ARCHIVES GRID LIST */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2 text-primary"></span>
                Parsing historic flag state issuance clearance registries ledger tracking matrices...
              </div>
            ) : archivedCertificates.length === 0 ? (
              <div className="text-center py-5 text-muted small">
                <i className="bi bi-file-earmark-x d-block fs-2 mb-2 text-black-50 opacity-25"></i>
                No historical flag state endorsement certificates located inside database indexing branches.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="py-3 border-bottom ps-3">Certificate Ref</th>
                      <th className="py-3 border-bottom">Endorsement Holder</th>
                      <th className="py-3 border-bottom">Certified Capacity Rank</th>
                      <th className="py-3 border-bottom">Authorization Date</th>
                      <th className="py-3 border-bottom">Expiry Date</th>
                      <th className="py-3 border-bottom text-center" style={{ width: '170px' }}>Document Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {archivedCertificates.map((cert) => (
                      <tr key={cert.id}>
                        {/* Maps directly to your column: reference_number */}
                        <td className="py-3 font-monospace fw-bold text-success ps-3" style={{ fontSize: '13px' }}>
                          {cert.reference_number}
                        </td>
                        
                        {/* Maps directly to your column: candidate_name */}
                        <td className="py-3">
                          <span className="fw-bold text-dark d-block">{cert.candidate_name}</span>
                          <small className="text-muted d-block font-monospace" style={{ fontSize: '12px' }}>{cert.email || 'N/A'}</small>
                        </td>
                        
                        {/* Maps directly to your column: rank_position */}
                        <td className="py-3 fw-semibold text-secondary" style={{ fontSize: '13.5px' }}>
                          {cert.rank_position}
                        </td>
                        
                        {/* Maps directly to your column: issue_date */}
                        <td className="py-3 text-muted small font-monospace">
                          {cert.issueDateFormatted}
                        </td>

                        {/* Calculates 5-year expiry date limit block dynamically via server response formatting */}
                        <td className="py-3 text-dark fw-medium small font-monospace">
                          {cert.validUntilFormatted}
                        </td>
                        
                        <td className="py-3 text-center">
                          <button 
                            type="button"
                            disabled={downloadingId === cert.id}
                            onClick={() => handleDownloadCertificateFile(cert.id, cert.reference_number)}
                            className="btn btn-sm btn-outline-primary px-3 py-1.5 rounded-3 fw-bold d-inline-flex align-items-center gap-1.5 shadow-none w-100 justify-content-center"
                            style={{ fontSize: '12px', border: '1.5px solid #2563eb', maxWidth: '140px' }}
                          >
                            {downloadingId === cert.id ? (
                              <><span className="spinner-border spinner-border-sm me-0.5"></span>Pulling...</>
                            ) : (
                              <>
                                <i className="bi bi-file-earmark-pdf-fill fs-6 text-danger"></i>
                                View Document
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default IssuedCertificates;