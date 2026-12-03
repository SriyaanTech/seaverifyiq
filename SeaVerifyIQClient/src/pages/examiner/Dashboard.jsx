import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';

const ExaminerDashboard = () => {
  // Extract logged-in context parameters cleanly
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Examiner' };

  // Local component collection states
  const [metrics, setMetrics] = useState({ todaysExams: 0, pendingResults: 0, certsToIssue: 0, thisMonthCompleted: 0 });
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardContext = async () => {
      try {
        const encodedName = encodeURIComponent(user.full_name);
        const response = await fetch(`${apiUrl}/examiner/dashboard-summary/${encodedName}`);
        const data = await response.json();
        
        if (response.ok && data.success) {
          setMetrics(data.metrics);
          setExams(data.exams);
        } else {
          console.error("Dashboard engine data lookup failed.");
        }
      } catch (err) {
        console.error("Network sync failure inside examiner dashboard layer:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardContext();
  }, [user.full_name]);

  const handleJoinMeeting = (link) => {
    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      alert("Meeting URL parameter index missing or dropped by administrator.");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-muted small bg-white rounded-4 shadow-sm">
        <span className="spinner-border spinner-border-sm me-2"></span>Loading examiner scoreboard matrix...
      </div>
    );
  }

  return (
    <div className="container-fluid p-0">
      {/* STAT CARDS */}
      <div className="row g-3 mb-4">
        {[
          { title: "TODAY'S EXAMS", value: metrics.todaysExams, label: "Scheduled", color: "#2d8cf0" },
          { title: "PENDING RESULTS", value: metrics.pendingResults, label: "Action needed", color: "#f0a500" },
          { title: "CERTS TO ISSUE", value: metrics.certsToIssue, label: "Ready", color: "#27ae60" },
          { title: "THIS MONTH", value: metrics.thisMonthCompleted, label: "Completed", color: "#6c757d" },
        ].map((card, index) => (
          <div className="col-12 col-sm-6 col-lg-6 col-xl-3" key={index}>
            <div style={{ backgroundColor: "#fff", borderRadius: "18px", padding: "24px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", height: "100%" }}>
              <p style={{ fontSize: "13px", color: "#6c7a89", fontWeight: "700", marginBottom: "12px", letterSpacing: "0.5px" }}>
                {card.title}
              </p>
              <h1 style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: "700", color: "#062347", marginBottom: "16px", lineHeight: "1" }}>
                {card.value}
              </h1>
              <span style={{ backgroundColor: `${card.color}20`, color: card.color, padding: "8px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                {card.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* TODAY SCHEDULE */}
      <div style={{ backgroundColor: "#fff", borderRadius: "20px", padding: window.innerWidth < 768 ? "18px" : "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h4 className="fw-bold m-0" style={{ color: "#062347", fontSize: "clamp(20px, 3vw, 28px)" }}>
            Today's Schedule
          </h4>
          <span style={{ fontSize: "13px", color: "#7f8c8d", fontWeight: "600" }}>
            {exams.length} Exams Scheduled
          </span>
        </div>

        {/* EXAM CARDS */}
        <div className="d-flex flex-column gap-3">
          {exams.length > 0 ? (
            exams.map((exam, index) => (
              <div key={index} className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center" style={{ padding: "18px", borderRadius: "16px", border: "1px solid #eef2f7", gap: "15px" }}>
                
                {/* LEFT */}
                <div className="d-flex align-items-center">
                  <div className="text-white fw-bold d-flex justify-content-center align-items-center" style={{ width: "50px", height: "50px", borderRadius: "50%", backgroundColor: exam.color, fontSize: "16px", marginRight: "14px", flexShrink: 0 }}>
                    {exam.initials}
                  </div>

                  <div>
                    <h5 className="m-0 fw-bold" style={{ fontSize: "16px", color: "#062347" }}>{exam.name}</h5>
                    <p className="m-0" style={{ color: "#7f8c8d", fontSize: "13px", marginTop: "4px" }}>{exam.rank}</p>
                    <p className="m-0" style={{ color: "#95a5a6", fontSize: "12px", marginTop: "2px" }}>{exam.time} IST</p>
                  </div>
                </div>

                {/* RIGHT */}
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {exam.status === "Live" ? (
                    <>
                      <span style={{ backgroundColor: "#e8f2ff", color: "#2d8cf0", padding: "7px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                        Live
                      </span>
                      <button type="button" onClick={() => handleJoinMeeting(exam.meetingLink)} className="btn text-white" style={{ backgroundColor: "#2d8cf0", border: "none", borderRadius: "10px", padding: "8px 18px", fontSize: "12px", fontWeight: "600" }}>
                        Join Now
                      </button>
                    </>
                  ) : (
                    <span style={{ backgroundColor: "#fff5dd", color: "#d48b00", padding: "7px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                      Upcoming
                    </span>
                  )}
                </div>

              </div>
            ))
          ) : (
            <div className="text-center py-4 text-muted small border rounded-3 border-dashed">
              No oral examinations listed for your account track balance calendar today.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExaminerDashboard;