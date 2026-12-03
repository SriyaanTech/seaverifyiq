import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';

const ExaminerIssueLetter = () => {
  const navigate = useNavigate();
  const { examId } = useParams();

  // Core functional state bindings
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState(null);

  // Form input control hooks
  const [candidateName, setCandidateName] = useState('');
  const [rankPosition, setRankPosition] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]); // Defaults cleanly to today's date
  const [issuingAuthority, setIssuingAuthority] = useState('DG Shipping, India');
  const [letterRemarks, setLetterRemarks] = useState('Demonstrated excellent knowledge of navigation, COLREGS, and emergency procedures. Highly recommended for certification.');

  useEffect(() => {
    if (!examId) return;
    const loadFormContext = async () => {
      try {
        const response = await fetch(`${apiUrl}/examiner/letter-context/${examId}`);
        const result = await response.json();
        
        if (response.ok && result.success) {
          setUserId(result.data.userId);
          setCandidateName(result.data.candidateName);
          setRankPosition(result.data.rankPosition || 'Captain / Master');
          setReferenceNumber(result.data.generatedRef);
        } else {
          console.error("Failed parsing candidate contextual details.");
        }
      } catch (err) {
        console.error("Network synchronization drop loading context:", err);
      } finally {
        setLoading(false);
      }
    };

    loadFormContext();
  }, [examId]);

  const handleIssueLetterSubmit = async (e) => {
    e.preventDefault();

    if (!candidateName.trim() || !rankPosition.trim() || !referenceNumber.trim()) {
      alert("All core alphanumeric parameters are mandatory.");
      return;
    }

    setSubmitting(true);

    const payload = {
      examId,
      userId,
      candidateName,
      rankPosition,
      referenceNumber,
      issueDate,
      issuingAuthority,
      letterRemarks
    };

    try {
      const response = await fetch(`${apiUrl}/examiner/issue-letter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert("Official letter compiled, logged, and dispatched successfully!");
        navigate('/examiner/candidates'); // Route user back to master dashboards
      } else {
        alert(data.error || "System rejected letter generation parameters.");
      }
    } catch (error) {
      console.error(error);
      alert("Network transmission failure mapping details down to MySQL database.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-muted small bg-white rounded-4 shadow-sm m-4">
        <span className="spinner-border spinner-border-sm me-2"></span>Compiling registration variables...
      </div>
    );
  }

  return (
    <div className="container-fluid px-2 px-md-3 px-lg-4 py-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* TITLE */}
      <div className="mb-4 text-start">
        <h1 style={{ color: "#062347", fontWeight: "700", fontSize: "clamp(28px, 5vw, 48px)", marginBottom: "10px" }}>
          Issue Letter
        </h1>
        <p style={{ color: "#6c7a89", fontSize: "clamp(14px, 2vw, 20px)", wordBreak: "break-word" }}>
          Issue Letter of Successful Completion and Passing Oral Examination
        </p>
      </div>

      <div style={{ backgroundColor: "#fff", borderRadius: "24px", padding: "30px", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
        
        {/* SUCCESS ALERT */}
        <div className="d-flex align-items-start align-items-md-center" style={{ backgroundColor: "#eef8f0", borderLeft: "5px solid #27ae60", borderRadius: "14px", padding: "18px 20px", marginBottom: "35px", gap: "12px" }}>
          <span style={{ fontSize: "22px", flexShrink: 0 }}>✅</span>
          <p style={{ margin: 0, fontSize: "clamp(14px, 2vw, 18px)", color: "#1f5133" }} className="text-start">
            <strong>{candidateName}</strong> has <strong>PASSED</strong> the oral examination. Issue the official letter below.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleIssueLetterSubmit}>
          <div className="row g-4 text-start">
            
            {/* CANDIDATE NAME */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold text-secondary small">CANDIDATE NAME</label>
              <input
                type="text"
                className="form-control text-dark shadow-none"
                value={candidateName}
                disabled={submitting}
                onChange={(e) => setCandidateName(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px" }}
              />
            </div>

            {/* RANK */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold text-secondary small">RANK / POSITION</label>
              <input
                type="text"
                className="form-control text-dark shadow-none"
                value={rankPosition}
                disabled={submitting}
                onChange={(e) => setRankPosition(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px" }}
              />
            </div>

            {/* REF NUMBER */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold text-secondary small">REFERENCE NUMBER</label>
              <input
                type="text"
                className="form-control text-dark font-monospace shadow-none"
                value={referenceNumber}
                disabled={submitting}
                onChange={(e) => setReferenceNumber(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px" }}
              />
            </div>

            {/* ISSUE DATE */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold text-secondary small">ISSUE DATE</label>
              <input
                type="date"
                className="form-control text-dark shadow-none"
                value={issueDate}
                disabled={submitting}
                onChange={(e) => setIssueDate(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px" }}
              />
            </div>

            {/* AUTHORITY */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold text-secondary small">ISSUING AUTHORITY</label>
              <select
                className="form-select text-dark shadow-none"
                value={issuingAuthority}
                disabled={submitting}
                onChange={(e) => setIssuingAuthority(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px" }}
              >
                <option value="DG Shipping, India">DG Shipping, India</option>
                <option value="IMO">IMO Standards</option>
                <option value="MCA UK">MCA UK</option>
                <option value="IMMARBE Belize">IMMARBE Belize</option>
              </select>
            </div>

            {/* REMARKS */}
            <div className="col-12">
              <label className="form-label fw-bold text-secondary small">EXAMINER REMARKS (FOR LETTER)</label>
              <textarea
                rows="4"
                className="form-control text-dark shadow-none"
                value={letterRemarks}
                disabled={submitting}
                onChange={(e) => setLetterRemarks(e.target.value)}
                style={{ borderRadius: "14px", padding: "14px", fontSize: "15px", resize: "none" }}
              ></textarea>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="mt-4 d-flex flex-column flex-sm-row gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="btn text-white w-100 w-sm-auto fw-bold d-flex align-items-center justify-content-center"
              style={{ backgroundColor: "#f0a500", border: "none", borderRadius: "14px", padding: "14px 35px", fontSize: "15px" }}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span> Compiling Document...
                </>
              ) : '📄 Issue Letter'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => navigate('/examiner/candidates')}
              className="btn bg-transparent text-secondary border-0"
              style={{ padding: "14px 20px", fontSize: "15px" }}
            >
              Cancel
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ExaminerIssueLetter;