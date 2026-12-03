import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';
import SeafarerSideBar from '../../components/SeafarerSideBar';
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function TakeMockTest() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'Seafarer' };

  const [rankText, setRankText] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // Stores user inputs: { questionId: 'B' }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  useEffect(() => {
    if (!user.id) return;
    const fetchExamPaper = async () => {
      try {
        const response = await fetch(`${apiUrl}/seafarer/mock-exam-paper/${user.id}`);
        const data = await response.json();
        if (response.ok && data.success) {
          setQuestions(data.questions);
          setRankText(data.rankText);
        }
      } catch (err) {
        console.error("Network sync failure pulling mock structures:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchExamPaper();
  }, [user.id]);

  const handleSelectOption = (questionId, optionLetter) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionLetter }));
  };

  const handleExamFormSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      alert("Please select answers for all 3 questions before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/seafarer/mock-exam-submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, responses: answers })
      });
      const data = await response.json();
      
      if (response.ok && data.success) {
        setResultSummary(data);
      } else {
        alert(data.error || "Error compiling examination grading framework.");
      }
    } catch (err) {
      console.error(err);
      alert("Network transmission timeout finalizing validation answers.");
    } finally {
      setSubmitting(false);
    }
  };

  const avatarInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'SF';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* <SeafarerSideBar /> */}

      <SeafarerTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        {/* Top Navbar */}
        {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '13px', backgroundColor: '#2563eb' }}>
                {avatarInitials}
              </div>
              <span className="fw-semibold text-dark me-2" style={{ fontSize: '14px' }}>{user.full_name}</span>
            </div>
          </div>
        </nav> */}

        {/* Workspace Canvas viewport viewport */}
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '850px' }}>
          
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Mandatory Pre-Oral Assessment</h2>
            <p className="text-muted small m-0 mt-0.5">Complete this short test entry targeting your specific rank selection checklist before unlocking assessment booking pools.</p>
          </div>

          {loading ? (
            <div className="text-center py-5 bg-white border rounded-4 shadow-sm text-muted small">
              <span className="spinner-border spinner-border-sm me-2 text-primary"></span>Generating customized dynamic questionnaire sheets fields...
            </div>
          ) : resultSummary ? (
            /* AFTER TEST SUBMISSION DISPLAY CARD */
            <div className="card p-5 border-0 shadow-sm rounded-4 text-center bg-white">
              <div className="display-4 mb-2">
                {resultSummary.status === 'Passed' ? '🎉' : '❌'}
              </div>
              <h3 className={`fw-bold ${resultSummary.status === 'Passed' ? 'text-success' : 'text-danger'}`}>
                Mock Examination {resultSummary.status.toUpperCase()}
              </h3>
              <p className="text-secondary mt-2">
                You scored <strong>{resultSummary.score} out of {resultSummary.totalQuestions}</strong> correct options configurations.
              </p>
              
              <div className="mt-4 d-flex justify-content-center gap-3">
                {resultSummary.status === 'Passed' ? (
                  <button onClick={() => navigate('/seafarer/book-assessment')} className="btn btn-primary px-4 py-2 rounded-3 fw-bold shadow-sm" style={{ backgroundColor: '#2563eb', border: 'none' }}>
                    Proceed to Slot Booking <i className="bi bi-arrow-right ms-1"></i>
                  </button>
                ) : (
                  <button onClick={() => window.location.reload()} className="btn btn-outline-danger px-4 py-2 rounded-3 fw-bold">
                    <i className="bi bi-arrow-clockwise me-1"></i> Attempt Replacement Test
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* ACTIVE EXAMINATION LOOP FORM */
            <form onSubmit={handleExamFormSubmit} className="text-start d-flex flex-column gap-4">
              <div className="alert alert-primary border-0 rounded-3 text-primary d-flex justify-content-between align-items-center shadow-sm py-2 px-3 small" style={{ backgroundColor: '#eff6ff' }}>
                <span>Target Assessment Material Endorsement: <strong>{rankText}</strong></span>
                <span className="badge bg-primary px-2.5 py-1.5 font-monospace">3 QUESTIONS</span>
              </div>

              {questions.map((q, idx) => (
                <div key={q.id} className="card p-4 border-0 shadow-sm rounded-4 bg-white">
                  <h6 className="fw-bold text-dark lh-base mb-3" style={{ fontSize: '15px' }}>
                    <span className="text-primary font-monospace me-1">{idx + 1}.</span> {q.question}
                  </h6>
                  
                  <div className="d-flex flex-column gap-2">
                    {['option_a', 'option_b', 'option_c', 'option_d'].map((optKey, oIdx) => {
                      const letter = ['A', 'B', 'C', 'D'][oIdx];
                      const isSelected = answers[q.id] === letter;
                      return (
                        <button
                          type="button"
                          key={optKey}
                          onClick={() => handleSelectOption(q.id, letter)}
                          className={`btn btn-sm w-100 text-start p-2.5 rounded-3 border transition-all shadow-none d-flex align-items-center`}
                          style={{
                            fontSize: '13.5px',
                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                            borderColor: isSelected ? '#2563eb' : '#e2e8f0',
                            color: isSelected ? '#1e40af' : '#334155',
                            fontWeight: isSelected ? '600' : '500'
                          }}
                        >
                          <span className={`rounded-circle d-inline-flex align-items-center justify-content-center me-3 fw-bold`} style={{ width: '22px', height: '22px', backgroundColor: isSelected ? '#2563eb' : '#f1f5f9', color: isSelected ? '#ffffff' : '#64748b', fontSize: '11px' }}>
                            {letter}
                          </span>
                          {q[optKey]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary rounded-3 py-2 px-5 fw-bold align-self-start shadow"
                style={{ backgroundColor: '#2563eb', border: 'none' }}
              >
                {submitting ? <><span className="spinner-border spinner-border-sm me-2"></span>Evaluating Response Logs...</> : 'Submit Mock Exam Paper'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}