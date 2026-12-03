import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import AdminSideBar from '../../components/AdminSideBar';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminRecordings() {
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

  // Core functional state hooks
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Streaming Modal Player States
  const [activeVideo, setActiveVideo] = useState(null); // Holds active video URL
  const [modalCandidate, setModalCandidate] = useState('');

  const fetchRecordingsRegistry = async () => {
    try {
      const response = await fetch(`${apiUrl}/admin/recordings-list`);
      const data = await response.json();
      if (response.ok && data.success) {
        setRecordings(data.recordings);
      } else {
        console.error("Failed compiling recording log blocks from server.");
      }
    } catch (error) {
      console.error("Network error fetching video registry logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordingsRegistry();
  }, []);

  const handlePlayRecording = (videoPath, candidate) => {
    // Dynamically map backend base url to point to static uploads assets directory path lines
    // Assumes your backend runs on port 3000 or matches your API URL base architecture paths
    const cleanBackendUrl = apiUrl.replace('/api', ''); // Strips out router namespace flags if present
    const completeStreamUrl = `${cleanBackendUrl}/${videoPath}`;
    
    setActiveVideo(completeStreamUrl);
    setModalCandidate(candidate);
  };

  const handleClosePlayerModal = () => {
    setActiveVideo(null);
    setModalCandidate('');
  };

  const getResultBadgeClass = (result) => {
    switch (result) {
      case 'Pass': return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
      case 'Fail': return 'bg-danger text-danger bg-opacity-10 border border-danger border-opacity-25';
      default: return 'bg-light text-secondary border';
    }
  };

  const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'AD';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* <AdminSideBar /> */}

      <AdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* Top Navbar Profile Line */}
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

        {/* Master Content Area Viewport */}
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
          <div className="mb-4">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Session Recordings Vault</h2>
            <p className="text-muted small m-0 mt-0.5">All oral assessment session recordings captured for compliance and audit logging</p>
          </div>

          {/* RECORDINGS DATA TABLE PANE */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2"></span>Compiling video logging records...
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th className="bg-transparent border-bottom pb-3">Candidate</th>
                      <th className="bg-transparent border-bottom pb-3">Exam Date</th>
                      <th className="bg-transparent border-bottom pb-3">Duration Status</th>
                      <th className="bg-transparent border-bottom pb-3">Examiner Board</th>
                      <th className="bg-transparent border-bottom pb-3">Result Grade</th>
                      <th className="bg-transparent border-bottom pb-3 text-center" style={{ width: '120px' }}>Recording</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recordings.length > 0 ? (
                      recordings.map((rec) => (
                        <tr key={rec.id}>
                          <td className="py-3.5 border-light text-dark fw-bold">{rec.candidate}</td>
                          <td className="py-3.5 border-light text-muted font-monospace" style={{ fontSize: '13px' }}>{rec.date}</td>
                          <td className="py-3.5 border-light text-secondary small">{rec.duration}</td>
                          <td className="py-3.5 border-light text-dark fw-medium">{rec.examiner}</td>
                          <td className="py-3.5 border-light">
                            <span className={`badge px-2.5 py-1.5 rounded-3 small fw-bold ${getResultBadgeClass(rec.result)}`} style={{ fontSize: '11px' }}>
                              ● {rec.result}
                            </span>
                          </td>
                          <td className="py-3.5 border-light text-center">
                            <button 
                              type="button" 
                              onClick={() => handlePlayRecording(rec.videoUrl, rec.candidate)}
                              className="btn btn-sm btn-outline-primary d-flex align-items-center justify-content-center gap-1.5 mx-auto px-3 py-1.5 rounded-3 fw-semibold shadow-none"
                              style={{ fontSize: '13px', borderWidth: '1.5px' }}
                            >
                              <i className="bi bi-play-fill fs-5"></i> Play Session
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5 text-muted small">
                          <i className="bi bi-camera-video-off d-block fs-2 mb-2 text-black-50 opacity-50"></i>
                          No uploaded video recording sessions found in database logs yet.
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

      {/* DYNAMIC BACKDROP STREAMING VIDEO MODAL LAYER CONTAINER */}
      {activeVideo && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1055 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-dark text-white">
              
              {/* MODAL HEADER */}
              <div className="modal-header border-bottom border-secondary border-opacity-25 px-4 bg-dark text-white d-flex align-items-center justify-content-between">
                <h5 className="modal-title fw-bold" style={{ fontSize: '16px' }}>
                  <i className="bi bi-shield-play text-primary me-2"></i> Audit Review: {modalCandidate}
                </h5>
                <button type="button" onClick={handleClosePlayerModal} className="btn-close btn-close-white shadow-none" aria-label="Close"></button>
              </div>
              
              {/* MODAL BODY VIDEO WORKSPACE SCREEN */}
              <div className="modal-body p-0 bg-black d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <video 
                  src={activeVideo} 
                  controls 
                  autoPlay 
                  className="w-100 h-100"
                  style={{ maxHeight: '75vh', objectFit: 'contain' }}
                >
                  Your browser does not support the HTML5 video streaming player layout.
                </video>
              </div>

              {/* MODAL FOOTER FEEDBACK METADATA */}
              <div className="modal-footer border-top border-secondary border-opacity-25 bg-dark px-4 py-2.5 d-flex justify-content-end">
                <button type="button" onClick={handleClosePlayerModal} className="btn btn-sm btn-secondary px-4 py-1.5 rounded-3 fw-semibold">
                  Close Session Viewer
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}