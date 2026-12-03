import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../URL.js';

export default function Register() {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: ''
  });

  const [otp, setOtp] = useState('');
  const [otpStage, setOtpStage] = useState(false);

  const [alert, setAlert] = useState({
    show: false,
    message: '',
    type: ''
  });

  // VALIDATION
  const isFullNameValid =
    formData.full_name.trim().length >= 3;

  const isEmailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

  const isPasswordValid =
    formData.password.length >= 6;

  const isFormValid =
    isFullNameValid &&
    isEmailValid &&
    isPasswordValid;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  // REGISTER
  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      const response = await fetch(
        `${apiUrl}/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setOtpStage(true);

        setAlert({
          show: true,
          message: data.message,
          type: 'success'
        });
      } else {
        setAlert({
          show: true,
          message: data.error,
          type: 'danger'
        });
      }
    } catch (err) {
      console.error(err);

      setAlert({
        show: true,
        message: 'Network error.',
        type: 'danger'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    try {
      setIsVerifying(true);

      const response = await fetch(
        `${apiUrl}/auth/verify-registration-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: formData.email,
            otp
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setAlert({
          show: true,
          message:
            'Account verified successfully. Redirecting to login...',
          type: 'success'
        });

        setFormData({
          full_name: '',
          email: '',
          password: ''
        });

        setOtp('');
        setOtpStage(false);

        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setAlert({
          show: true,
          message: data.error,
          type: 'danger'
        });
      }
    } catch (err) {
      console.error(err);

      setAlert({
        show: true,
        message: 'Verification failed.',
        type: 'danger'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="container d-flex justify-content-center align-items-center min-vh-100"
      style={{ backgroundColor: '#f4f7f6' }}
    >
      <div
        className="card p-4 w-100 border-0 shadow-sm"
        style={{
          maxWidth: '500px',
          borderRadius: '12px'
        }}
      >
        <div className="text-center mb-4">
          <h2
            style={{
              color: '#1a365d',
              fontWeight: '700'
            }}
          >
            SeaVerifyIQ
          </h2>

          <p className="text-muted">
            Create your Maritime Digital Account
          </p>
        </div>

        {alert.show && (
          <div
            className={`alert alert-${alert.type}`}
          >
            {alert.message}
          </div>
        )}

        {!otpStage ? (
          <form onSubmit={handleRegister}>
            <div className="mb-3">
              <label className="form-label">
                Full Name
              </label>

              <input
                type="text"
                className="form-control"
                id="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />

              {formData.full_name &&
                !isFullNameValid && (
                  <small className="text-danger">
                    Full name must be at least 3
                    characters.
                  </small>
                )}
            </div>

            <div className="mb-3">
              <label className="form-label">
                Email
              </label>

              <input
                type="email"
                className="form-control"
                id="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              {formData.email &&
                !isEmailValid && (
                  <small className="text-danger">
                    Enter a valid email address.
                  </small>
                )}
            </div>

            <div className="mb-3">
              <label className="form-label">
                Password
              </label>

              <input
                type="password"
                className="form-control"
                id="password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              {formData.password &&
                !isPasswordValid && (
                  <small className="text-danger">
                    Password must be at least 6
                    characters.
                  </small>
                )}
            </div>

            <button
              type="submit"
              disabled={
                !isFormValid || isLoading
              }
              className="btn w-100 text-white d-flex align-items-center justify-content-center gap-2"
              style={{
                backgroundColor: isFormValid
                  ? '#1a365d'
                  : '#94a3b8'
              }}
            >
              {isLoading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                  />
                  Sending OTP...
                </>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>
            <div className="text-center mb-4">
              <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: '#e8f0fe',
                  fontSize: '28px'
                }}
              >
                📩
              </div>

              <h4
                className="fw-bold mb-1"
                style={{ color: '#1a365d' }}
              >
                Verify OTP
              </h4>

              <p className="text-muted small mb-0">
                Enter the 6-digit code sent to
              </p>

              <p
                className="fw-semibold"
                style={{ color: '#1a365d' }}
              >
                {formData.email}
              </p>
            </div>

            <div className="d-flex justify-content-center gap-2 mb-4">
              {[0, 1, 2, 3, 4, 5].map(
                (index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    value={otp[index] || ''}
                    onChange={(e) => {
                      const value =
                        e.target.value;

                      if (
                        !/^[0-9]?$/.test(value)
                      )
                        return;

                      const otpArray =
                        otp.split('');

                      otpArray[index] =
                        value;

                      setOtp(
                        otpArray.join('')
                      );

                      if (
                        value &&
                        e.target.nextSibling
                      ) {
                        e.target.nextSibling.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.key ===
                          'Backspace' &&
                        !otp[index] &&
                        e.target
                          .previousSibling
                      ) {
                        e.target.previousSibling.focus();
                      }
                    }}
                    className="form-control text-center fw-bold"
                    style={{
                      width: '52px',
                      height: '58px',
                      fontSize: '22px',
                      borderRadius: '12px'
                    }}
                    required
                  />
                )
              )}
            </div>

            <button
              type="submit"
              disabled={
                otp.length !== 6 ||
                isVerifying
              }
              className="btn w-100 text-white fw-semibold d-flex align-items-center justify-content-center gap-2"
              style={{
                backgroundColor: '#1a365d',
                padding: '12px',
                borderRadius: '10px'
              }}
            >
              {isVerifying ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                  />
                  Verifying...
                </>
              ) : (
                'Verify & Create Account'
              )}
            </button>

            <div className="text-center mt-3">
              <small className="text-muted">
                Didn’t receive OTP?
              </small>

              <button
                type="button"
                className="btn btn-link text-decoration-none p-0 ms-1"
                style={{
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                Resend
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}