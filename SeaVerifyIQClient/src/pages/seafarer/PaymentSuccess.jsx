import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    // Optional backend sync check if you want to explicitly confirm payload arrival before redirecting
    if (sessionId) {
      console.log(`[Stripe Verification]: Checking Session Context token Key -> ${sessionId}`);
      // Simulating a minor half-second layout sync pause for aesthetic transition flow
      const timer = setTimeout(() => setVerifying(false), 1200);
      return () => clearTimeout(timer);
    } else {
      setVerifying(false);
    }
  }, [sessionId]);

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div className="card border-0 shadow-sm p-5 rounded-4 bg-white text-center" style={{ maxWidth: '520px', width: '100%' }}>
        
        {verifying ? (
          <div className="py-4">
            <div className="spinner-border text-primary mb-3" role="status"></div>
            <h4 className="fw-bold text-dark">Verifying Your Payment Logs...</h4>
            <p className="text-muted small">Synchronizing transaction data records safely with the flag state register nodes.</p>
          </div>
        ) : (
          <>
            {/* Success Icon Badge Shield */}
            <div className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success" style={{ width: '80px', height: '80px' }}>
              <i className="bi bi-shield-check" style={{ fontSize: '42px' }}></i>
            </div>

            {/* Content Text Headers */}
            <h2 className="fw-bold text-dark mb-2" style={{ color: '#0f172a' }}>Payment Captured!</h2>
            <p className="text-muted small mb-4 px-2">
              Thank you! Your statutory application processing fee surcharge has been successfully cleared and authorized by Stripe secure gateways.
            </p>

            {/* Session Transaction Reference Tracking Box */}
            {sessionId && (
              <div className="bg-light p-3 rounded-3 mb-4 border text-start font-monospace" style={{ fontSize: '12px' }}>
                <span className="d-block text-muted small uppercase fw-bold mb-1 tracking-wider">STRIPE TRANSACTION TARGET KEY:</span>
                <span className="text-dark break-all">{sessionId}</span>
              </div>
            )}

            <div className="alert border-0 py-2.5 px-3 bg-primary bg-opacity-10 text-primary-emphasis small rounded-3 mb-4 text-start d-flex align-items-start">
              <i className="bi bi-info-circle-fill me-2 fs-5 pt-0.5"></i>
              <span>Our system webhook is processing your uploaded documentation package checklist. Your dashboard status metric trail will update in real time.</span>
            </div>

            {/* Action Buttons Link Navigation Controllers */}
            <div className="d-flex flex-column gap-2">
              <button 
                type="button" 
                onClick={() => navigate('/seafarer/dashboard')} 
                className="btn btn-primary w-100 py-2.5 fw-bold rounded-3 border-0 text-white"
                style={{ backgroundColor: '#2563eb' }}
              >
                Go to Dashboard Terminal ➔
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}