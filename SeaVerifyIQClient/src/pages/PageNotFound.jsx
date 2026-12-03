import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container d-flex flex-column justify-content-center align-items-center min-vh-100 text-center" style={{ backgroundColor: '#f4f7f6' }}>
      <div className="p-5 bg-white rounded shadow-sm" style={{ maxWidth: '500px', borderRadius: '12px' }}>
        
        {/* Maritime / Warning Visual Icon */}
        <div className="mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" fill="#1a365d" className="bi bi-compass" viewBox="0 0 16 16">
            <path d="M8 16.016a7.5 7.5 0 0 0 1.962-14.74A1 1 0 0 0 9 0H7a1 1 0 0 0-.962 1.276A7.5 7.5 0 0 0 8 16.016zm6.5-7.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>
            <path d="m8.5 5.5 1 2.5-2.5 1-1-2.5 2.5-1z"/>
          </svg>
        </div>

        <h1 className="display-1 fw-bold" style={{ color: '#1a365d' }}>404</h1>
        <h3 className="fw-bold mb-3 text-dark">Lost at Sea?</h3>
        
        <p className="text-muted mb-4">
          The coordinates you entered did not lead to a valid page. The resource might have been moved, deleted, or never existed.
        </p>

        <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
          <Link to="/" className="btn px-4 py-2 text-white fw-semibold" style={{ backgroundColor: '#1a365d' }}>
            Return to Safe Harbor (Login)
          </Link>
        </div>
      </div>
    </div>
  );
}