import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function JoinAssessment() {

  const navigate = useNavigate();

  const user =
    JSON.parse(localStorage.getItem('user')) || {
      id: null,
      full_name: 'John Doe'
    };

  // MEDIA STATES
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // STREAM STATE
  const [stream, setStream] = useState(null);

  // VIDEO REF
  const videoRef = useRef(null);

  const avatarInitials = user.full_name
    ? user.full_name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
    : 'JD';

  // INITIALIZE CAMERA + MIC
  useEffect(() => {

    startMedia();

    return () => {
      stopMedia();
    };

  }, []);
  useEffect(() => {

    if (videoRef.current && stream && !isVideoOff) {

      videoRef.current.srcObject = stream;

    }

  }, [stream, isVideoOff]);

  // START USER MEDIA
  const startMedia = async () => {

    try {

      const mediaStream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

    } catch (err) {

      console.error('Media access error:', err);

      alert(
        'Camera/Microphone permission denied.'
      );
    }
  };

  // STOP MEDIA
  const stopMedia = () => {

    if (stream) {

      stream.getTracks().forEach(track => {
        track.stop();
      });

    }
  };

  // TOGGLE MIC
  const toggleMute = () => {

    if (!stream) return;

    stream.getAudioTracks().forEach(track => {
      track.enabled = isMuted;
    });

    setIsMuted(!isMuted);
  };

  // TOGGLE VIDEO
  const toggleVideo = () => {

    if (!stream) return;

    const videoTrack = stream.getVideoTracks()[0];

    if (!videoTrack) return;

    // TURN OFF
    if (!videoTrack.enabled) {

      videoTrack.enabled = true;

      // REATTACH STREAM
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setIsVideoOff(false);

    } else {

      // TURN ON
      videoTrack.enabled = false;

      setIsVideoOff(true);
    }
  };

  // LEAVE SESSION
  const handleLeaveSession = () => {

    const confirmLeave =
      window.confirm(
        'Are you sure you want to leave the assessment?'
      );

    if (!confirmLeave) return;

    stopMedia();

    navigate('/seafarer/dashboard');
  };

  return (

    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f3f4f6'
      }}
    >

      <SeafarerTopBar />

      {/* MAIN CONTENT */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          overflowY: 'auto',
          height: '100vh'
        }}
      >

        <div
          className="p-4 mx-auto w-100 flex-grow-1 d-flex flex-column"
          style={{
            maxWidth: '1200px'
          }}
        >

          {/* HEADER */}
          <div className="mb-3">

            <h2
              className="fw-bold text-dark m-0"
              style={{
                color: '#1e293b'
              }}
            >
              Online Assessment
            </h2>

            <p className="text-muted small m-0">
              Live Oral Examination Session
            </p>

          </div>

          {/* EXAM BANNER */}
          <div
            className="card border-0 shadow-sm p-3 rounded-4 mb-3 text-white"
            style={{
              backgroundColor: '#0f172a'
            }}
          >

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">

              <div>

                <span
                  className="badge bg-primary text-uppercase px-2 py-1 mb-1 fw-bold"
                  style={{
                    fontSize: '10px'
                  }}
                >
                  Live Session
                </span>

                <h5
                  className="fw-bold m-0"
                  style={{
                    fontSize: '16px'
                  }}
                >
                  Oral Examination — Captain / Master
                </h5>

                <small
                  className="d-flex align-items-center gap-1 small mt-1"
                  style={{
                    color: '#f87171'
                  }}
                >
                  <i className="bi bi-record-fill text-danger"></i>
                  Recording active
                </small>

              </div>

              <div className="text-end small">
                Duration: 45—60 min
              </div>

            </div>

          </div>

          {/* VIDEO ROOM */}
          <div
            className="card border-0 shadow-sm rounded-4 flex-grow-1 d-flex flex-column overflow-hidden text-white mb-3"
            style={{
              backgroundColor: '#111827'
            }}
          >

            {/* ROOM HEADER */}
            <div
              className="px-4 py-2 d-flex justify-content-between align-items-center border-bottom border-secondary border-opacity-25"
              style={{
                backgroundColor: '#1f2937'
              }}
            >

              <div className="small text-muted">
                SeaVerifyIQ Live Assessment
              </div>

              <div className="d-flex gap-2">

                <span className="badge bg-dark border border-secondary">
                  HD
                </span>

                <span className="badge bg-dark border border-secondary">
                  LIVE
                </span>

              </div>

            </div>

            {/* VIDEO GRID */}
            <div
              className="row g-0 flex-grow-1 align-items-center text-center p-3"
              style={{
                minHeight: '450px'
              }}
            >

              {/* EXAMINER */}
              <div
                className="col-md-6 h-100 d-flex align-items-center justify-content-center border-end border-secondary border-opacity-10 position-relative"
                style={{
                  backgroundColor: '#1e293b'
                }}
              >

                <div>

                  <div
                    className="bg-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 shadow-lg"
                    style={{
                      width: '80px',
                      height: '80px',
                      fontSize: '24px'
                    }}
                  >
                    RS
                  </div>

                  <h6 className="fw-bold text-white">
                    Capt. R. Sharma
                  </h6>

                  <span className="small">
                    Examiner
                  </span>

                </div>

              </div>

              {/* USER VIDEO */}
              <div
                className="col-md-6 h-100 d-flex align-items-center justify-content-center position-relative"
                style={{
                  backgroundColor: '#0f172a'
                }}
              >

                {isVideoOff ? (

                  <div className="text-center">

                    <div
                      className="bg-secondary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                      style={{
                        width: '90px',
                        height: '90px',
                        fontSize: '28px'
                      }}
                    >
                      {avatarInitials}
                    </div>

                    <h6>{user.full_name}</h6>

                  </div>

                ) : (

                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-100 h-100"
                    style={{
                      objectFit: 'cover'
                    }}
                  />

                )}

                {isMuted && (

                  <span
                    className="position-absolute bottom-0 end-0 m-3 badge bg-danger"
                  >
                    <i className="bi bi-mic-mute-fill"></i>
                    {' '}Muted
                  </span>

                )}

              </div>

            </div>

            {/* CONTROLS */}
            <div
              className="py-3 d-flex justify-content-center gap-3 border-top border-secondary border-opacity-10"
              style={{
                backgroundColor: '#0f172a'
              }}
            >

              {/* MIC */}
              <button
                onClick={toggleMute}
                className={`btn text-white ${isMuted
                    ? 'bg-danger'
                    : 'bg-secondary'
                  }`}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px'
                }}
              >
                <i
                  className={`bi ${isMuted
                      ? 'bi-mic-mute-fill'
                      : 'bi-mic-fill'
                    } fs-4`}
                ></i>
              </button>

              {/* VIDEO */}
              <button
                onClick={toggleVideo}
                className={`btn text-white ${isVideoOff
                    ? 'bg-danger'
                    : 'bg-secondary'
                  }`}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px'
                }}
              >
                <i
                  className={`bi ${isVideoOff
                      ? 'bi-camera-video-off-fill'
                      : 'bi-camera-video-fill'
                    } fs-4`}
                ></i>
              </button>

              {/* CHAT */}
              <button
                onClick={() => setChatOpen(!chatOpen)}
                className={`btn text-white ${chatOpen
                    ? 'bg-primary'
                    : 'bg-secondary'
                  }`}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px'
                }}
              >
                <i className="bi bi-chat-fill fs-4"></i>
              </button>

              {/* LEAVE */}
              <button
                onClick={handleLeaveSession}
                className="btn btn-danger text-white"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px'
                }}
              >
                <i className="bi bi-telephone-x-fill fs-4"></i>
              </button>

            </div>

          </div>

          {/* FOOTER */}
          <div
            className="text-center text-muted py-2 border rounded-3 bg-white"
            style={{
              fontSize: '12px'
            }}
          >
            <i className="bi bi-shield-lock-fill"></i>
            {' '}
            Secure encrypted examination session
          </div>

        </div>

      </div>

    </div>
  );
}