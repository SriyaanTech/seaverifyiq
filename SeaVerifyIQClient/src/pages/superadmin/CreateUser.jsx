import { useState } from 'react';
import { apiUrl } from '../../../URL.js';
import SuperAdminSideBar from '../../components/SuperAdminSideBar';
import SuperAdminTopBar from '../../components/SuperAdminTopBar';

export default function CreateUser() {

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'admin'
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {

      const response = await fetch(`${apiUrl}/superadmin/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(data.message);

        setFormData({
          full_name: '',
          email: '',
          password: '',
          role: 'admin'
        });

      } else {
        alert(data.error || 'Failed creating user.');
      }

    } catch (err) {
      console.error(err);
      alert('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // <div
    //   className="d-flex"
    //   style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}
    // >

    <div
      style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}
    >
      {/* <SuperAdminSideBar /> */}

      <SuperAdminTopBar />

      <div
        className="flex-grow-1 d-flex flex-column"
        style={{ overflowY: 'auto', height: '100vh' }}
      >
        <div
          className="p-4 p-md-5 mx-auto w-100"
          style={{ maxWidth: '850px' }}
        >

          {/* HEADER */}
          <div className="mb-4 text-start">
            <h2
              className="fw-bold text-dark m-0"
              style={{ color: '#1e293b', fontSize: '26px' }}
            >
              Create Platform User
            </h2>

            <p className="text-muted small m-0 mt-1">
              Register new administrative, examiner, or seafarer access credentials into the platform ecosystem.
            </p>
          </div>

          {/* FORM CARD */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">

            <h5
              className="fw-bold text-dark mb-3"
              style={{ fontSize: '15px' }}
            >
              User Registration Form
            </h5>

            <form
              onSubmit={handleSubmit}
              className="d-flex flex-column gap-3 small"
            >

              {/* FULL NAME */}
              <div>
                <label
                  className="fw-bold text-secondary mb-1.5"
                  style={{ fontSize: '13px' }}
                >
                  Full Name
                </label>

                <input
                  type="text"
                  className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full legal name..."
                  required
                />
              </div>

              {/* EMAIL */}
              <div>
                <label
                  className="fw-bold text-secondary mb-1.5"
                  style={{ fontSize: '13px' }}
                >
                  Email Address
                </label>

                <input
                  type="email"
                  className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter registered email address..."
                  required
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  className="fw-bold text-secondary mb-1.5"
                  style={{ fontSize: '13px' }}
                >
                  Password
                </label>

                <input
                  type="password"
                  className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter secure access password..."
                  required
                />
              </div>

              {/* ROLE */}
              <div className="w-50">
                <label
                  className="fw-bold text-secondary mb-1.5"
                  style={{ fontSize: '13px' }}
                >
                  User Role Assignment
                </label>

                <select
                  className="form-select form-select-sm py-2 rounded-3 shadow-none fw-semibold text-dark"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="admin">Admin</option>
                  <option value="examiner">Examiner</option>
                  <option value="seafarer">Seafarer</option>
                  <option value="authority">Authority</option>
                </select>
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-sm btn-danger py-2 px-4 mt-3 rounded-3 fw-bold align-self-start shadow-sm"
                style={{ backgroundColor: '#dc2626', border: 'none' }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </button>

            </form>

          </div>

        </div>
      </div>
    </div>
  );
}