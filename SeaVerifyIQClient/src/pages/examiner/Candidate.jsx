import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';

const ExaminerCandidates = () => {

  const navigate = useNavigate();

  const user =
    JSON.parse(localStorage.getItem('user')) || {
      full_name: 'Examiner'
    };

  /**
   * ============================================
   * STATE
   * ============================================
   */

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tracks local join state
  const [clickedMeets, setClickedMeets] = useState({});

  /**
   * ============================================
   * FETCH EXAMINER ROSTER
   * ============================================
   */

  useEffect(() => {

    const fetchExaminerRoster = async () => {

      try {

        const encodedName =
          encodeURIComponent(user.full_name);

        const response = await fetch(
          `${apiUrl}/examiner/roster/${encodedName}`
        );

        const data = await response.json();

        if (response.ok && data.success) {

          setCandidates(data.candidates);

          /**
           * RESTORE LOCAL JOIN STATE
           */

          const clickState = {};

          data.candidates.forEach(candidate => {

            if (
              localStorage.getItem(
                `joined_${candidate.id}`
              ) === 'true'
            ) {
              clickState[candidate.id] = true;
            }
          });

          setClickedMeets(clickState);

        } else {

          console.error(
            'Failed loading candidate roster logs.'
          );
        }

      } catch (err) {

        console.error(
          'Network error fetching roster:',
          err
        );

      } finally {

        setLoading(false);
      }
    };

    fetchExaminerRoster();

  }, [user.full_name]);

  /**
   * ============================================
   * ACTION HANDLER
   * ============================================
   */

  const handleActionTrigger = (
    candidate,
    actionType
  ) => {

    /**
     * JOIN MEETING
     */

    if (actionType === 'JOIN') {

      const targetMeetUrl =
        candidate.meetingLink ||
        'https://meet.google.com';

      window.open(
        targetMeetUrl,
        '_blank',
        'noopener,noreferrer'
      );

      /**
       * STORE LOCAL JOIN MEMORY
       */

      localStorage.setItem(
        `joined_${candidate.id}`,
        'true'
      );

      setClickedMeets(prev => ({
        ...prev,
        [candidate.id]: true
      }));
    }

    /**
     * SUBMIT RESULT
     */

    else if (actionType === 'GRADE') {

      navigate(
        `/examiner/submitresult/${candidate.id}`,
        {
          state: { candidate }
        }
      );
    }
  };

  /**
   * ============================================
   * ACTION STATE RESOLVER
   * ============================================
   */

  const resolveCandidateStepDetails = (
    candidate
  ) => {

    const dbStatus =
      candidate.status
        ? candidate.status.toLowerCase()
        : 'scheduled';

    /**
     * FINALIZED RESULT STATES
     */

    if (dbStatus === 'passed') {

      return {
        step: 'CLOSED',
        text: 'Submitted',
        bg: '#16a34a'
      };
    }

    if (dbStatus === 'failed') {

      return {
        step: 'CLOSED',
        text: 'Closed',
        bg: '#6c7a89'
      };
    }

    /**
     * MEETING JOINED
     */

    if (clickedMeets[candidate.id]) {

      return {
        step: 'GRADE',
        text: '📝 Grade',
        bg: '#2d8cf0'
      };
    }

    /**
     * DEFAULT STATE
     */

    return {
      step: 'JOIN',
      text: '📹 Join Meet',
      bg: '#17a589'
    };
  };

  /**
   * ============================================
   * AVATAR COLORS
   * ============================================
   */

  const getAvatarColor = (index) => {

    const tones = [
      '#2d8cf0',
      '#17a589',
      '#f0a500',
      '#9b59b6',
      '#ef4444'
    ];

    return tones[index % tones.length];
  };

  return (
    <div className="container-fluid p-0">

      {/* ============================================
          PAGE TITLE
      ============================================ */}

      <div className="mb-4 mb-md-5 text-start">

        <h1
          style={{
            color: "#062347",
            fontWeight: "700",
            fontSize: "clamp(28px, 5vw, 52px)",
            marginBottom: "10px"
          }}
        >
          Candidate Assessment Roster
        </h1>

        <p
          style={{
            color: "#6c7a89",
            fontSize: "clamp(14px, 2vw, 18px)",
            marginBottom: 0
          }}
        >
          Welcome back,
          <strong className="text-dark">
            {' '}{user.full_name}
          </strong>.
          Below are your active oral review tracks.
        </p>

      </div>

      {/* ============================================
          LOADING STATE
      ============================================ */}

      {loading ? (

        <div
          className="text-center py-5 text-muted small bg-white rounded-4 shadow-sm"
        >

          <span className="spinner-border spinner-border-sm me-2"></span>

          Compiling assigned seafarers examination matrix...

        </div>

      ) : (

        <>
          {/* ============================================
              DESKTOP TABLE
          ============================================ */}

          <div
            className="d-none d-lg-block"
            style={{
              backgroundColor: "#fff",
              borderRadius: "22px",
              padding: "30px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
            }}
          >

            {/* TABLE HEADER */}

            <div
              className="row align-items-center pb-3 text-start"
              style={{
                borderBottom: "2px solid #edf2f7",
                color: "#6c7a89",
                fontWeight: "700",
                fontSize: "14px"
              }}
            >

              <div className="col-3">
                CANDIDATE
              </div>

              <div className="col-2">
                RANK
              </div>

              <div className="col-2">
                COUNTRY
              </div>

              <div className="col-2">
                EXAM DATE
              </div>

              <div className="col-1">
                STATUS
              </div>

              <div className="col-2 text-center">
                ACTION
              </div>

            </div>

            {/* TABLE ROWS */}

            {candidates.length > 0 ? (

              candidates.map((candidate, index) => {

                const actionConfig =
                  resolveCandidateStepDetails(candidate);

                return (

                  <div
                    key={candidate.id || index}
                    className="row align-items-center py-4 text-start"
                    style={{
                      borderBottom:
                        index !== candidates.length - 1
                          ? "1px solid #edf2f7"
                          : "none"
                    }}
                  >

                    {/* CANDIDATE */}

                    <div className="col-3 d-flex align-items-center">

                      <div
                        className="text-white fw-bold d-flex justify-content-center align-items-center"
                        style={{
                          width: "50px",
                          height: "50px",
                          borderRadius: "50%",
                          backgroundColor: getAvatarColor(index),
                          marginRight: "14px",
                          fontSize: "16px",
                          flexShrink: 0
                        }}
                      >

                        {
                          candidate.name
                            ? candidate.name
                                .split(' ')
                                .map(n => n[0])
                                .join('')
                                .toUpperCase()
                                .substring(0, 2)
                            : 'JD'
                        }

                      </div>

                      <div>

                        <h6
                          style={{
                            margin: 0,
                            fontWeight: "700",
                            fontSize: "16px",
                            color: "#062347"
                          }}
                        >
                          {candidate.name}
                        </h6>

                        <p
                          style={{
                            fontSize: '13px',
                            color: '#2d8cf0',
                            margin: 0
                          }}
                        >
                          {candidate.email}
                        </p>

                      </div>

                    </div>

                    {/* RANK */}

                    <div className="col-2">

                      <span
                        style={{
                          fontSize: "15px",
                          color: "#062347",
                          fontWeight: "600"
                        }}
                      >
                        {candidate.rank}
                      </span>

                    </div>

                    {/* COUNTRY */}

                    <div className="col-2">

                      <span
                        style={{
                          fontSize: "15px",
                          color: "#062347",
                          fontWeight: "600"
                        }}
                      >
                        {candidate.code} {candidate.country}
                      </span>

                    </div>

                    {/* EXAM DATE */}

                    <div className="col-2">

                      <span
                        style={{
                          fontSize: "14px",
                          color: "#7f8c8d",
                          fontWeight: "600"
                        }}
                      >
                        {candidate.examDate}
                      </span>

                    </div>

                    {/* STATUS */}

                    <div className="col-1">

                      <span
                        style={{
                          backgroundColor: `${candidate.statusColor}15`,
                          color: candidate.statusColor,
                          padding: "4px 8px",
                          borderRadius: "14px",
                          fontSize: "10px",
                          fontWeight: "600",
                          display: "inline-block",
                          whiteSpace: "nowrap",
                          lineHeight: "1.2"
                        }}
                      >
                        {candidate.status}
                      </span>

                    </div>

                    {/* ACTION */}

                    <div className="col-2 text-center">

                      <button
                        type="button"
                        disabled={
                          actionConfig.step === 'CLOSED'
                        }
                        onClick={() =>
                          handleActionTrigger(
                            candidate,
                            actionConfig.step
                          )
                        }
                        className="btn btn-sm text-white shadow-none fw-bold mx-auto"
                        style={{
                          backgroundColor: actionConfig.bg,
                          borderRadius: "10px",
                          padding: "8px 16px",
                          fontSize: "12px",
                          minWidth: "115px",
                          cursor:
                            actionConfig.step === 'CLOSED'
                              ? 'not-allowed'
                              : 'pointer',
                          opacity:
                            actionConfig.step === 'CLOSED'
                              ? 0.5
                              : 1
                        }}
                      >
                        {actionConfig.text}
                      </button>

                    </div>

                  </div>
                );
              })

            ) : (

              <div className="text-center py-4 text-muted small">

                No candidates scheduled under your profile currently.

              </div>

            )}

          </div>
        </>
      )}

    </div>
  );
};

export default ExaminerCandidates;