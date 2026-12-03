import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ExaminerLiveExam = () => {

  const navigate = useNavigate();

  // EXAMINER USER
  const user =
    JSON.parse(localStorage.getItem('user')) || {
      full_name: 'Capt. R. Sharma'
    };

  // STATES
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [stream, setStream] = useState(null);
  const [duration, setDuration] = useState(0);

  // VIDEO REF
  const videoRef = useRef(null);

  // INITIALS
  const examinerInitials =
    user.full_name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || 'RS';

  // TIMER
  useEffect(() => {

    const timer = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);

  }, []);

  // START CAMERA + MIC
  useEffect(() => {

    startMedia();

    return () => {
      stopMedia();
    };

  }, []);

  // REATTACH STREAM
  useEffect(() => {

    if (
      videoRef.current &&
      stream &&
      !isVideoOff
    ) {
      videoRef.current.srcObject = stream;
    }

  }, [stream, isVideoOff]);

  // FORMAT TIMER
  const formatTime = seconds => {

    const hrs =
      String(Math.floor(seconds / 3600)).padStart(2, '0');

    const mins =
      String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');

    const secs =
      String(seconds % 60).padStart(2, '0');

    return `${hrs}:${mins}:${secs}`;
  };

  // START MEDIA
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

      console.error(err);

      alert(
        'Unable to access camera or microphone.'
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

    const audioTrack =
      stream.getAudioTracks()[0];

    if (!audioTrack) return;

    audioTrack.enabled = !audioTrack.enabled;

    setIsMuted(!audioTrack.enabled);
  };

  // TOGGLE VIDEO
  const toggleVideo = () => {

    if (!stream) return;

    const videoTrack =
      stream.getVideoTracks()[0];

    if (!videoTrack) return;

    videoTrack.enabled = !videoTrack.enabled;

    if (videoTrack.enabled) {

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setIsVideoOff(false);

    } else {

      setIsVideoOff(true);
    }
  };

  // END SESSION
  const handleEndExam = () => {

    const confirmEnd =
      window.confirm(
        'End this examination session?'
      );

    if (!confirmEnd) return;

    stopMedia();

    navigate('/examiner/dashboard');
  };

  return (

    <div className="container-fluid px-2 px-md-3 px-lg-4">

      {/* PAGE TITLE */}
      <div className="mb-4">

        <h1
          style={{
            color: '#062347',
            fontWeight: '700',
            fontSize: 'clamp(28px, 5vw, 48px)',
            marginBottom: '10px'
          }}
        >
          Live Examination
        </h1>

        <p
          style={{
            color: '#6c7a89',
            fontSize: 'clamp(14px, 2vw, 20px)'
          }}
        >
          John Doe — Captain / Master
        </p>

      </div>

      {/* VIDEO PANEL */}
      <div
        style={{
          backgroundColor: '#121331',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
        }}
      >

        {/* TOP BAR */}
        <div
          className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 px-3 px-md-4 py-3"
          style={{
            backgroundColor: '#121331',
            borderBottom:
              '1px solid rgba(255,255,255,0.05)'
          }}
        >

          <div className="d-flex flex-wrap align-items-center">

            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: '#ff3b30',
                marginRight: '12px'
              }}
            ></div>

            <h5
              className="m-0 text-white fw-bold"
              style={{
                fontSize: 'clamp(14px, 2vw, 18px)'
              }}
            >
              Live Oral Exam — John Doe
            </h5>

            <span
              style={{
                color: '#9aa5c3',
                marginLeft: '16px',
                fontSize: 'clamp(12px, 2vw, 16px)'
              }}
            >
              {formatTime(duration)}
            </span>

          </div>

          <div className="d-flex gap-2 flex-wrap">

            <button
              className="btn text-white"
              style={{
                backgroundColor: '#2b2c4d',
                borderRadius: '10px',
                border: 'none',
                padding: '8px 16px',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              🔴 REC
            </button>

            <button
              className="btn text-white"
              style={{
                backgroundColor: '#2b2c4d',
                borderRadius: '10px',
                border: 'none',
                padding: '8px 16px',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              LIVE
            </button>

          </div>

        </div>

        {/* VIDEO AREA */}
        <div className="row g-0">

          {/* CANDIDATE */}
          <div
            className="col-12 col-lg-6 d-flex flex-column justify-content-center align-items-center text-center"
            style={{
              backgroundColor: '#17253c',
              minHeight: '420px',
              padding: '30px 20px'
            }}
          >

            <div
              className="text-white fw-bold d-flex justify-content-center align-items-center"
              style={{
                width: '90px',
                height: '90px',
                borderRadius: '50%',
                backgroundColor: '#2d8cf0',
                fontSize: '42px',
                marginBottom: '18px'
              }}
            >
              JD
            </div>

            <h3 className="text-white fw-bold">
              John Doe
            </h3>

            <p
              style={{
                color: '#8fa2c1'
              }}
            >
              Candidate
            </p>

          </div>

          {/* EXAMINER */}
          <div
            className="col-12 col-lg-6 position-relative d-flex justify-content-center align-items-center"
            style={{
              backgroundColor: '#0f172a',
              minHeight: '420px',
              borderTop: '2px solid #f0a500',
              borderLeft:
                window.innerWidth >= 992
                  ? '2px solid #f0a500'
                  : 'none'
            }}
          >

            {isVideoOff ? (

              <div className="text-center">

                <div
                  className="text-white fw-bold d-flex justify-content-center align-items-center mx-auto"
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    backgroundColor: '#8b5a2b',
                    fontSize: '42px',
                    marginBottom: '18px'
                  }}
                >
                  {examinerInitials}
                </div>

                <h3 className="text-white fw-bold">
                  {user.full_name}
                </h3>

                <p
                  style={{
                    color: '#8fa2c1'
                  }}
                >
                  Examiner (You)
                </p>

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
          className="d-flex flex-wrap justify-content-center align-items-center gap-3 py-4 px-3"
          style={{
            backgroundColor: '#121331'
          }}
        >

          {/* MIC */}
          <button
            onClick={toggleMute}
            className={`btn text-white ${
              isMuted
                ? 'bg-danger'
                : 'bg-secondary'
            }`}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              border: 'none',
              fontSize: '24px'
            }}
          >
            <i
              className={`bi ${
                isMuted
                  ? 'bi-mic-mute-fill'
                  : 'bi-mic-fill'
              }`}
            ></i>
          </button>

          {/* VIDEO */}
          <button
            onClick={toggleVideo}
            className={`btn text-white ${
              isVideoOff
                ? 'bg-danger'
                : 'bg-secondary'
            }`}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              border: 'none',
              fontSize: '24px'
            }}
          >
            <i
              className={`bi ${
                isVideoOff
                  ? 'bi-camera-video-off-fill'
                  : 'bi-camera-video-fill'
              }`}
            ></i>
          </button>

          {/* CHAT */}
          <button
            onClick={() =>
              setChatOpen(!chatOpen)
            }
            className={`btn text-white ${
              chatOpen
                ? 'bg-primary'
                : 'bg-secondary'
            }`}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              border: 'none',
              fontSize: '24px'
            }}
          >
            <i className="bi bi-chat-fill"></i>
          </button>

          {/* NOTES */}
          <button
            className="btn text-white bg-secondary"
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              border: 'none',
              fontSize: '24px'
            }}
          >
            <i className="bi bi-journal-text"></i>
          </button>

          {/* END */}
          <button
            onClick={handleEndExam}
            className="btn text-white"
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              backgroundColor: '#ff3b30',
              border: 'none',
              fontWeight: '700'
            }}
          >
            End
          </button>

        </div>

      </div>

      {/* NOTES */}
      <div
        className="mt-4"
        style={{
          backgroundColor: '#fff',
          borderRadius: '22px',
          padding: '20px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}
      >

        <h3
          style={{
            color: '#062347',
            fontWeight: '700',
            marginBottom: '20px'
          }}
        >
          Examiner Notes (Private)
        </h3>

        <textarea
          rows="6"
          value={notes}
          onChange={(e) =>
            setNotes(e.target.value)
          }
          placeholder="Add notes during examination..."
          className="form-control"
          style={{
            borderRadius: '16px',
            padding: '18px',
            fontSize: '16px',
            resize: 'none'
          }}
        ></textarea>

      </div>

    </div>
  );
};

export default ExaminerLiveExam;