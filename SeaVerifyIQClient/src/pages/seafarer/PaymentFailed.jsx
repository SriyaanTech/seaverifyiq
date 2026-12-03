import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PaymentFailed() {
  const navigate = useNavigate();

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div className="card border-0 shadow-lg p-5 rounded-4 bg-white text-center" style={{ maxWidth: '500px', width: '100%' }}>
        
        {/* Failure Warning Icon Badge Shield */}
        <div className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10 text-danger" style={{ width: '80px', height: '80px' }}>
          <i className="bi bi-exclamation-octagon" style={{ fontSize: '42px' }}></i>
        </div>

        {/* Content Text Headers */}
        <h2 className="fw-bold text-dark mb-2" style={{ color: '#0f172a' }}>Transaction Declined</h2>
        <p className="text-muted small mb-4 px-3">
          Your payment session loop was canceled or interrupted. No processing fee balances have been charged to your selected card.
        </p>

        <div className="bg-light p-3 rounded-3 mb-4 border text-start small text-muted">
          <span className="fw-bold text-dark d-block mb-1">Common troubleshooting checkpoints:</span>
          <ul className="m-0 ps-3 style" style={{ fontSize: '13px', lineHeight: '1.5' }}>
            <li>Insufficient balance allocations or limits.</li>
            <li>Incorrect security CVC validation keys inputted.</li>
            <li>The dynamic transaction window timed out before authorization.</li>
          </ul>
        </div>

        {/* Action Buttons Link Navigation Controllers */}
        <div className="row g-2">
          <div className="col-6">
            <button 
              type="button" 
              onClick={() => navigate('/seafarer/documents')} 
              className="btn btn-sm btn-light border w-100 py-2.5 rounded-3 fw-bold text-dark"
            >
              ↩ Return to Form
            </button>
          </div>
          <div className="col-6">
            <button 
              type="button" 
              onClick={() => navigate('/seafarer/dashboard')} 
              className="btn btn-sm btn-outline-primary w-100 py-2.5 rounded-3 fw-bold"
              style={{ border: '1.5px solid #2563eb' }}
            >
              Dashboard Home
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}