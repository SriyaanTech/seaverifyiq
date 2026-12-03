import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Imported useNavigate to handle post-alert routing
import { apiUrl } from '../../../URL';
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function Profile() {
  const navigate = useNavigate(); // Formally initialized navigation hook
  const user = JSON.parse(localStorage.getItem('user')) || {};

  const [formData, setFormData] = useState({
    email: '',
    title: '',
    surname: '',
    first_names: '',
    nationality: '',
    place_of_birth: '',
    country_of_birth: '',
    dob: '',
    sex: '',
    return_address: '',
    home_address: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${apiUrl}/seafarer/profile/${user.id}`);
      const data = await response.json();

      if (data.success) {
        setFormData({
          email: data.user?.email || '',
          title: data.profile?.title || '',
          surname: data.profile?.surname || '',
          first_names: data.profile?.first_names || '',
          nationality: data.profile?.nationality || '',
          place_of_birth: data.profile?.place_of_birth || '',
          country_of_birth: data.profile?.country_of_birth || '',
          dob: data.profile?.dob ? data.profile.dob.split('T')[0] : '',
          sex: data.profile?.sex || '',
          return_address: data.profile?.return_address || '',
          home_address: data.profile?.home_address || ''
        });
      }
    } catch (err) {
      console.error('Failed fetching profile:', err);
    } fileGrownUp();
  };

  const fileGrownUp = () => setLoading(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`${apiUrl}/seafarer/profile/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: user.id,
          ...formData
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Update failed');
      }

      // 🚀 THE LOGOUT/LOGIN TRIGGER FIX: Alert, wipe session data, and force login routing
      alert('Profile updated successfully! Please log out and log back in to apply your new credentials across the platform.');
      
      localStorage.removeItem('user'); // Wipes current stale cache session immediately 
      
      // Update this route string to match your exact user login path if different (e.g., '/login')
      navigate('/login'); 

    } catch (err) {
      console.error(err);
      alert('Failed updating profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-dark text-white">
        Loading Profile...
      </div>
    );
  }

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg,#0f172a,#111827,#1e293b)' }}>
      <SeafarerTopBar />

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card border-0 shadow-lg" style={{ borderRadius: '24px', overflow: 'hidden', background: '#ffffff' }}>
              
              {/* HEADER */}
              <div className="p-4 p-md-5 text-white" style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
                <div className="d-flex align-items-center">
                  <div className="d-flex justify-content-center align-items-center me-4" style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', fontSize: '32px', fontWeight: '700' }}>
                    {formData.first_names?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h2 className="fw-bold mb-1">My Profile</h2>
                    <p className="mb-0" style={{ opacity: 0.9 }}>Manage your profile information</p>
                  </div>
                </div>
              </div>

              {/* BODY FORM MATRIX */}
              <div className="p-4 p-md-5">
                <form onSubmit={handleSave}>
                  <div className="row g-4 text-start">
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Title</label>
                      <select name="title" className="form-select form-select-lg" value={formData.title} onChange={handleChange}>
                        <option value="">Select</option>
                        <option value="Mr">Mr</option>
                        <option value="Mrs">Mrs</option>
                        <option value="Ms">Ms</option>
                        <option value="Capt">Capt</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">First Names</label>
                      <input type="text" name="first_names" className="form-control form-control-lg" value={formData.first_names} onChange={handleChange} />
                    </div>

                    <div className="col-md-5">
                      <label className="form-label fw-semibold">Surname</label>
                      <input type="text" name="surname" className="form-control form-control-lg" value={formData.surname} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Email Address</label>
                      <input type="email" name="email" className="form-control form-control-lg" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Nationality</label>
                      <input type="text" name="nationality" className="form-control form-control-lg" value={formData.nationality} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Place Of Birth</label>
                      <input type="text" name="place_of_birth" className="form-control form-control-lg" value={formData.place_of_birth} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Country Of Birth</label>
                      <input type="text" name="country_of_birth" className="form-control form-control-lg" value={formData.country_of_birth} onChange={handleChange} />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Date Of Birth</label>
                      <input type="date" name="dob" className="form-control form-control-lg" value={formData.dob} onChange={handleChange} />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Gender</label>
                      <select name="sex" className="form-select form-select-lg" value={formData.sex} onChange={handleChange}>
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="col-md-12">
                      <label className="form-label fw-semibold">Return Address</label>
                      <textarea name="return_address" className="form-control form-control-lg" rows="3" value={formData.return_address} onChange={handleChange} />
                    </div>

                    <div className="col-md-12">
                      <label className="form-label fw-semibold">Home Address</label>
                      <textarea name="home_address" className="form-control form-control-lg" rows="3" value={formData.home_address} onChange={handleChange} />
                    </div>
                  </div>

                  <div className="mt-5 text-start">
                    <button type="submit" disabled={saving} className="btn btn-lg px-5 text-white" style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', border: 'none', borderRadius: '12px', fontWeight: '600', minWidth: '220px' }}>
                      {saving ? 'Saving Changes...' : 'Save Profile'}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}