import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';

const ExaminerSubmitResult = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId } = useParams(); // Safely captures the dynamic :examId parameter value

  // State state definitions
  const [candidateData, setCandidateData] = useState(location.state?.candidate || null);
  const [loading, setLoading] = useState(!location.state?.candidate);
  const [selectedStatus, setSelectedStatus] = useState(''); // Holds 'Passed' or 'Failed'
  const [remarks, setRemarks] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fallback programmatic context lookup fetch invocation block
  useEffect(() => {
    if (location.state?.candidate) return; // Skip lookup if parameters were passed securely via routing memory states

    const fetchCandidateContext = async () => {
      try {
        // Utilizing the letter context endpoint to pull candidate details for this specific exam
        const response = await fetch(`${apiUrl}/examiner/letter-context/${examId}`);
        const result = await response.json();
        
        if (response.ok && result.success) {
          setCandidateData({
            id: result.data.examId,
            name: result.data.candidateName,
            rank: result.data.rankPosition || 'Captain / Master',
            email: 'Awaiting sync...'
          });
        } else {
          console.error("Failed parsing candidate metadata configurations.");
        }
      } catch (err) {
        console.error("Network sync crash pulling dynamic exam routing rows:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateContext();
  }, [examId, location.state]);

  const handleSubmitResultForm = async (e) => {
    e.preventDefault();

    if (!selectedStatus) {
      alert("Please select either PASS or FAIL option cards to conclude assessment.");
      return;
    }
    if (!remarks.trim()) {
      alert("Examiner remarks comments block is mandatory.");
      return;
    }
    if (!videoFile) {
      alert("Please upload the session MP4 file recording asset.");
      return;
    }

    setSubmitting(true);

    // Build multi-part FormData container boundaries to ship raw binary files seamlessly over HTTP pipeline
    const formData = new FormData();
    formData.append('examId', candidateData.id);
    formData.append('status', selectedStatus === 'PASS' ? 'Passed' : 'Failed');
    formData.append('remarks', remarks);
    formData.append('recordingFile', videoFile);

    try {
      const response = await fetch(`${apiUrl}/examiner/submit-result`, {
        method: 'PUT',
        body: formData // Form data auto-injects proper multipart boundaries content-type logs
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert("Oral examination result ledger compiled and finalized safely!");
        navigate('/examiner/candidates'); // Push examiner back to roster boards
      } else {
        alert(data.error || "System rejected result data packages mapping updates.");
      }
    } catch (error) {
      console.error(error);
      alert("Network transmission failure mapping parameters down to core MySQL servers.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-muted small bg-white rounded-4 shadow-sm m-4">
        <span className="spinner-border spinner-border-sm me-2"></span>Synchronizing assessment target context strings...
      </div>
    );
  }

  return (
    <div className="container-fluid px-2 px-md-3 px-lg-4 py-4" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      
      {/* TITLE */}
      <div className="mb-4 text-start">
        <h1 style={{ color: "#062347", fontWeight: "700", fontSize: "clamp(28px, 5vw, 48px)", marginBottom: "10px" }}>
          Submit Examination Result
        </h1>
        <p style={{ color: "#6c7a89", fontSize: "clamp(14px, 2vw, 20px)", wordBreak: "break-word" }}>
          {candidateData?.name} — {candidateData?.rank}
        </p>
      </div>

      <div style={{ backgroundColor: "#fff", borderRadius: "24px", padding: "30px", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
        
        {/* CANDIDATE PROFILE SPECIFICATION DISPLAY OVERLAY */}
        <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start text-center text-md-start" style={{ backgroundColor: "#f4f7fb", borderRadius: "18px", padding: "20px", marginBottom: "35px", gap: "20px" }}>
          <div className="text-white fw-bold d-flex justify-content-center align-items-center" style={{ width: "65px", height: "65px", borderRadius: "50%", backgroundColor: "#2d8cf0", fontSize: "24px", flexShrink: 0 }}>
            {candidateData?.name ? candidateData.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'JD'}
          </div>
          <div>
            <h2 style={{ fontWeight: "700", marginBottom: "6px", fontSize: "26px", color: '#062347' }}>{candidateData?.name}</h2>
            <p style={{ color: "#6c7a89", fontSize: "15px", margin: 0 }}>
              {candidateData?.rank} {candidateData?.email && `| ${candidateData.email}`}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitResultForm}>
          
          {/* SELECTION INTERACTIVE CARDS BLOCK MATRIX */}
          <h3 style={{ color: "#062347", fontWeight: "700", marginBottom: "20px", fontSize: "20px" }} className="text-start">
            Select Evaluation Status
          </h3>

          <div className="row g-3 mb-5">
            {/* PASS OPTION GRID LAYOUT CARD */}
            <div className="col-12 col-lg-6" onClick={() => !submitting && setSelectedStatus('PASS')}>
              <div style={{ 
                border: selectedStatus === 'PASS' ? "2.5px solid #27ae60" : "2px solid #dfe6ee", 
                borderRadius: "22px", padding: "25px", cursor: submitting ? "not-allowed" : "pointer", height: "100%",
                backgroundColor: selectedStatus === 'PASS' ? '#f4fbf7' : 'transparent',
                transition: 'all 0.2s ease-in-out'
              }}>
                <div style={{ fontSize: "45px", color: "#27ae60" }}>✅</div>
                <h2 style={{ color: "#27ae60", fontWeight: "700", marginTop: "15px", fontSize: "28px" }}>PASS</h2>
                <p style={{ color: "#6c7a89", fontSize: "15px", marginBottom: 0 }}>
                  Candidate has successfully passed and verified all structural statutory oral review components.
                </p>
              </div>
            </div>

            {/* FAIL OPTION GRID LAYOUT CARD */}
            <div className="col-12 col-lg-6" onClick={() => !submitting && setSelectedStatus('FAIL')}>
              <div style={{ 
                border: selectedStatus === 'FAIL' ? "2.5px solid #ff3b30" : "2px solid #dfe6ee", 
                borderRadius: "22px", padding: "25px", cursor: submitting ? "not-allowed" : "pointer", height: "100%",
                backgroundColor: selectedStatus === 'FAIL' ? '#fff5f5' : 'transparent',
                transition: 'all 0.2s ease-in-out'
              }}>
                <div style={{ fontSize: "45px", color: "#ff3b30" }}>❌</div>
                <h2 style={{ color: "#ff3b30", fontWeight: "700", marginTop: "15px", fontSize: "28px" }}>FAIL</h2>
                <p style={{ color: "#6c7a89", fontSize: "15px", marginBottom: 0 }}>
                  Candidate has failed to demonstrate required standards across core assessment criteria rows.
                </p>
              </div>
            </div>
          </div>

          {/* DYNAMIC BINARY SESSION VIDEO RECORDING ATTACHMENT COMPONENT */}
          <div className="mb-5 text-start">
            <label className="form-label fw-bold" style={{ color: "#6c7a89", fontSize: "14px" }}>
              UPLOAD SESSION RECORDING (MP4 FORMAT ONLY) *
            </label>
            <div className="p-4 rounded-3 text-center border d-flex flex-column align-items-center justify-content-center bg-light bg-opacity-50" style={{ borderStyle: 'dashed', borderColor: '#cbd5e1' }}>
              <i className="bi bi-camera-reels fs-2 text-secondary mb-2"></i>
              <input 
                type="file" 
                accept="video/mp4"
                disabled={submitting}
                onChange={(e) => setVideoFile(e.target.files[0])}
                className="form-control form-control-sm w-auto shadow-none border-light-subtle rounded-3 text-dark bg-white"
                style={{ fontSize: '13px' }}
              />
              <span className="text-muted small mt-2" style={{ fontSize: '12px' }}>
                {videoFile ? `Attached File Asset: ${videoFile.name} (${(videoFile.size / (1024 * 1024)).toFixed(2)} MB)` : 'Maximum allowable session compression package limits bound down to 100MB'}
              </span>
            </div>
          </div>

          {/* EXAMINER TEXTUAL REMARKS FIELD */}
          <div className="mb-4 text-start">
            <label className="form-label fw-bold" style={{ color: "#6c7a89", fontSize: "14px" }}>
              EXAMINER PERFORMANCE DEBRIEF REMARKS *
            </label>
            <textarea
              rows="5"
              disabled={submitting}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="form-control shadow-none text-dark"
              placeholder="Provide clear diagnostic breakdown annotations mapping candidate performance metrics parameters during this assessment review execution node..."
              style={{ borderRadius: "16px", padding: "18px", fontSize: "15px", resize: "none", border: '1px solid #cbd5e1' }}
            ></textarea>
          </div>

          {/* INTERACTIVE ACTION BUTTON PANELS */}
          <div className="d-flex flex-column flex-sm-row gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="btn text-white w-100 w-sm-auto d-flex align-items-center justify-content-center fw-semibold"
              style={{ backgroundColor: "#2d8cf0", border: "none", borderRadius: "14px", padding: "14px 35px", fontSize: '15px' }}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span> Shipping Data logs...
                </>
              ) : 'Submit Result'}
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => navigate('/examiner/candidates')}
              className="btn w-100 w-sm-auto bg-transparent text-secondary fw-semibold"
              style={{ border: "2px solid #dfe6ee", borderRadius: "14px", padding: "14px 35px", fontSize: '15px' }}
            >
              Cancel
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default ExaminerSubmitResult;