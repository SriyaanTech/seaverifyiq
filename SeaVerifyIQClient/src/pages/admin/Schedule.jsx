import { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import AdminSideBar from '../../components/AdminSideBar';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminSchedule() {
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

  const [schedules, setSchedules] = useState([]);
  const [examiners, setExaminers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const initWorkspace = async () => {
      try {
        const schedRes = await fetch(`${apiUrl}/admin/exam-schedules`);
        const schedData = await schedRes.json();
        if (schedRes.ok && schedData.success) setSchedules(schedData.schedules);

        const exRes = await fetch(`${apiUrl}/admin/examiners`);
        const exData = await exRes.json();
        if (exRes.ok && exData.success) setExaminers(exData.examiners);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    initWorkspace();
  }, []);

  // Central field mutation handler
  const handleLiveFieldMutation = async (examId, currentItem, mutatedField, newValue) => {
    setUpdatingId(examId);

    const targetPayload = {
      examId,
      examiner: mutatedField === 'examiner' ? newValue : currentItem.examiner,
      mode: mutatedField === 'mode' ? newValue : currentItem.mode,
      meetingLink: mutatedField === 'meetingLink' ? newValue : currentItem.meetingLink,
      status: currentItem.status
    };

    // If all essential options are provided, auto-confirm the status
    if (targetPayload.examiner && targetPayload.mode && targetPayload.meetingLink) {
      targetPayload.status = 'Confirmed';
    } else {
      targetPayload.status = 'Pending';
    }

    try {
      const response = await fetch(`${apiUrl}/admin/update-allotment`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(targetPayload)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSchedules(prev => prev.map(item => item.id === examId ? { 
          ...item, 
          examiner: targetPayload.examiner,
          mode: targetPayload.mode,
          meetingLink: targetPayload.meetingLink,
          status: targetPayload.status
        } : item));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Inline array mutation helper specifically for smooth typing feel
  const handleLinkTextTyping = (examId, text) => {
    setSchedules(prev => prev.map(item => item.id === examId ? { ...item, meetingLink: text } : item));
  };

  const getStatusBadgeClass = (status) => {
    return status === 'Confirmed' 
      ? 'bg-success text-success bg-opacity-10 border border-success border-opacity-25'
      : 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
  };

  const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'AD';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* <AdminSideBar /> */}
      <AdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
        {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '13px', backgroundColor: '#6366f1' }}>
                {adminInitials}
              </div>
              <span className="fw-semibold text-dark me-2" style={{ fontSize: '14px' }}>{user.full_name}</span>
            </div>
          </div>
        </nav> */}

        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1350px' }}>
          
          <div className="mb-4">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Exam Schedule Workspace</h2>
            <p className="text-muted small m-0 mt-0.5">Allocate examiners, verify communication platforms, and paste interview video links</p>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            {loading ? (
              <div className="text-center py-5 text-muted small">
                <span className="spinner-border spinner-border-sm me-2"></span>Compiling active booking rosters...
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                    <tr>
                      <th>Candidate</th>
                      <th>Rank</th>
                      <th>Date & Time</th>
                      <th style={{ width: '190px' }}>Assigned Examiner</th>
                      <th style={{ width: '150px' }}>Platform Mode</th>
                      <th style={{ width: '260px' }}>Paste Meeting Invite Link</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedules.length > 0 ? (
                      schedules.map((sched) => {
                        const rowProcessing = updatingId === sched.id;
                        return (
                          <tr key={sched.id} style={{ opacity: rowProcessing ? 0.6 : 1 }}>
                            <td className="py-3 border-light text-dark fw-bold">{sched.candidate}</td>
                            <td className="py-3 border-light text-secondary small">{sched.rank}</td>
                            <td className="py-3 border-light text-dark fw-medium font-monospace" style={{ fontSize: '12px' }}>{sched.dateTime}</td>
                            
                            {/* EXAMINER */}
                            <td className="py-3 border-light">
                              <select
                                disabled={rowProcessing}
                                value={sched.examiner}
                                onChange={(e) => handleLiveFieldMutation(sched.id, sched, 'examiner', e.target.value)}
                                className="form-select form-select-sm shadow-none rounded-2 border-light-subtle text-dark"
                                style={{ fontSize: '13px' }}
                              >
                                <option value="">-- Unassigned --</option>
                                {examiners.map(ex => (
                                  <option key={ex.id} value={ex.name}>{ex.name}</option>
                                ))}
                              </select>
                            </td>

                            {/* MODE */}
                            <td className="py-3 border-light">
                              <select
                                disabled={rowProcessing}
                                value={sched.mode}
                                onChange={(e) => handleLiveFieldMutation(sched.id, sched, 'mode', e.target.value)}
                                className="form-select form-select-sm shadow-none rounded-2 border-light-subtle text-dark"
                                style={{ fontSize: '13px' }}
                              >
                                <option value="">-- Choose --</option>
                                <option value="Zoom">Zoom Video</option>
                                <option value="Teams">MS Teams</option>
                                <option value="Google Meet">Google Meet</option>
                              </select>
                            </td>

                            {/* NEW LIVE MEETING LINK INPUT COL */}
                            <td className="py-3 border-light">
                              <input 
                                type="url"
                                disabled={rowProcessing}
                                value={sched.meetingLink || ''}
                                onChange={(e) => handleLinkTextTyping(sched.id, e.target.value)}
                                onBlur={(e) => handleLiveFieldMutation(sched.id, sched, 'meetingLink', e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleLiveFieldMutation(sched.id, sched, 'meetingLink', e.target.value)}
                                placeholder="Paste https://url-invite-link..."
                                className="form-control form-control-sm py-1 rounded-2 shadow-none text-dark font-monospace"
                                style={{ fontSize: '12px', border: '1px solid #dee2e6' }}
                              />
                            </td>

                            {/* STATUS */}
                            <td className="py-3 border-light">
                              <span className={`badge px-2.5 py-1.5 rounded-3 fw-bold ${getStatusBadgeClass(sched.status)}`} style={{ fontSize: '12px' }}>
                                {sched.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-muted small">No assessment slots found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}