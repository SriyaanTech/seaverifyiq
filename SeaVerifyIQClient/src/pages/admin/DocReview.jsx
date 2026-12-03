// import { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { apiUrl } from '../../../URL.js';
// import AdminSideBar from '../../components/AdminSideBar';
// import AdminTopBar from '../../components/AdminTopBar';

// export default function AdminDocReview() {
//   // Destructure all possible variations of route parameter names to prevent undefined bugs
//   const { candidateId, id, userId, candId } = useParams(); 
//   const navigate = useNavigate();
//   const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

//   // Assignment with fallback: takes the first value that is not undefined
//   const activeUserId = candidateId || id || userId || candId;

//   // Workspace data container states
//   const [reviewContext, setReviewContext] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [actionProcessing, setActionProcessing] = useState({});
  
//   // State to track the asset currently being previewed in the modal
//   const [previewAssetId, setPreviewAssetId] = useState(null);

//   useEffect(() => {
//     if (!activeUserId) {
//       console.error("Could not extract a valid ID from the URL route parameters.");
//       return;
//     }
    
//     const fetchReviewContext = async () => {
//       try {
//         // Direct request to the corrected backend route
//         const response = await fetch(`${apiUrl}/admin/review-context/${activeUserId}`);
//         const data = await response.json();
//         if (response.ok && data.success) {
//           setReviewContext(data.data);
//         } else {
//           console.error("Failed to load candidate profile collection data layers.");
//         }
//       } catch (error) {
//         console.error("Network error during data synchronization:", error);
//       } 
//       finally {
//         setLoading(false);
//       }
//     };
//     fetchReviewContext();
//   }, [activeUserId]);

//   // Handler for internal note text mutation in real time
//   const handleNoteTextMutation = (assetId, text) => {
//     setReviewContext(prev => ({
//       ...prev,
//       assets: prev.assets.map(asset => asset.id === assetId ? { ...asset, note: text } : asset)
//     }));
//   };

//   // Dispatches status update (Approved/Rejected) to the API
//   const handleUpdateAssetStatus = async (assetId, targetStatus) => {
//     const assetObj = reviewContext.assets.find(a => a.id === assetId);
//     setActionProcessing(prev => ({ ...prev, [assetId]: true }));

//     try {
//       const response = await fetch(`${apiUrl}/admin/verify-doc`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           assetId: assetId,
//           status: targetStatus,
//           adminNote: assetObj.note || (targetStatus === 'Approved' ? 'Valid and verified' : 'Rejected document criteria')
//         })
//       });
//       const data = await response.json();
      
//       if (response.ok && data.success) {
//         // Reflect change inside local hooks following successful server confirmation
//         setReviewContext(prev => ({
//           ...prev,
//           assets: prev.assets.map(asset => asset.id === assetId ? { ...asset, status: targetStatus } : asset)
//         }));
//       } else {
//         alert(data.error || "Verification pipeline adjustment fault.");
//       }
//     } catch (error) {
//       console.error(error);
//       alert("Transmission failure while adjusting database parameters.");
//     } finally {
//       setActionProcessing(prev => ({ ...prev, [assetId]: false }));
//     }
//   };

//   const getStatusBadgeClass = (status) => {
//     switch (status) {
//       case 'Approved': return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
//       case 'Pending': return 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
//       case 'Rejected': return 'bg-danger text-danger bg-opacity-10 border border-danger border-opacity-25';
//       default: return 'bg-light text-secondary border';
//     }
//   };

//   const parseJsonAddress = (addrString) => {
//     try { if (!addrString) return {}; return typeof addrString === 'string' ? JSON.parse(addrString) : addrString; } catch { return {}; }
//   };

//   const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'AD';

//   if (loading) {
//     return (
//       <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
//         <AdminSideBar />
//         <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted small">
//           <span className="spinner-border spinner-border-sm me-2"></span>Compiling full candidate folder profiles...
//         </div>
//       </div>
//     );
//   }

//   return (
//     // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
//       <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
//       {/* <AdminSideBar /> */}
//       <AdminTopBar />

//       <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
//         {/* Top Navbar */}
//         {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
//           <div className="container-fluid justify-content-end">
//             <div className="d-flex align-items-center">
//               <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '13px', backgroundColor: '#6366f1' }}>
//                 {adminInitials}
//               </div>
//               <span className="fw-semibold text-dark me-2" style={{ fontSize: '14px' }}>{user.full_name}</span>
//             </div>
//           </div>
//         </nav> */}

//         {/* Main Workspace Dashboard Canvas Area */}
//         <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
//           <div className="mb-4 d-flex justify-content-between align-items-center">
//             <div>
//               <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Verification Workspace Terminal</h2>
//               <p className="text-muted small m-0 mt-0.5">Audit complete candidate textual form details parameters side-by-side with file repositories</p>
//             </div>
//             <button onClick={() => navigate('/admin/candidates')} className="btn btn-sm btn-outline-secondary px-3 py-2 fw-semibold rounded-3"><i className="bi bi-arrow-left me-1.5"></i> Back to Roster</button>
//           </div>

//           {/* SECTION 1: BIOMETRIC & PERSONAL TEXT DETAILS */}
//           <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4">
//             <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-3.5" style={{ fontSize: '12px', color: '#64748b' }}>Candidate Registration Biomaterial Records</h5>
//             <div className="row g-3 small text-start">
//               <div className="col-md-4"><strong>Full Name:</strong> <span className="text-secondary">{reviewContext?.profile?.title} {reviewContext?.profile?.first_names} {reviewContext?.profile?.surname}</span></div>
//               <div className="col-md-4"><strong>Email:</strong> <span className="text-secondary">{reviewContext?.profile?.email}</span></div>
//               <div className="col-md-4"><strong>Nationality:</strong> <span className="text-secondary">{reviewContext?.profile?.nationality}</span></div>
//               <div className="col-md-4"><strong>Date of Birth:</strong> <span className="text-secondary">{reviewContext?.profile?.dob ? new Date(reviewContext.profile.dob).toLocaleDateString() : 'N/A'}</span></div>
//               <div className="col-md-4"><strong>Target Endorsement:</strong> <span className="text-primary fw-bold">{reviewContext?.profile?.cert_type}</span></div>
//               <div className="col-md-4"><strong>SMarT Cadet Funding Status:</strong> <span className="text-secondary">{reviewContext?.profile?.smart_funding}</span></div>
//             </div>
//             <hr className="my-3.5" />
//             <div className="row g-3 small text-start">
//               <div className="col-md-6">
//                 <span className="fw-bold text-dark d-block mb-1">Return Mailing Address</span>
//                 {(() => {
//                   const r = parseJsonAddress(reviewContext?.profile?.return_address);
//                   return r.line1 ? <div className="text-muted">{r.line1}, {r.city}, {r.postcode}, {r.country}</div> : 'Not provided';
//                 })()}
//               </div>
//               <div className="col-md-6">
//                 <span className="fw-bold text-dark d-block mb-1">Home Connection Details</span>
//                 {(() => {
//                   const h = parseJsonAddress(reviewContext?.profile?.home_address);
//                   return h.line1 ? <div className="text-muted">{h.line1}, {h.city} {h.phone && `| Tel: ${h.phone}`}</div> : 'Not provided';
//                 })()}
//               </div>
//             </div>
//           </div>

//           {/* SECTION 2: VOYAGE HISTORY DATA GRID (SEA SERVICE DAYS) */}
//           <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4">
//             <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-3" style={{ fontSize: '12px', color: '#64748b' }}>Sea Service Voyage Matrix Logbook Entries</h5>
//             {reviewContext?.logs && reviewContext.logs.length > 0 ? (
//               <div className="table-responsive">
//                 <table className="table table-bordered table-sm align-middle small m-0 text-nowrap" style={{ fontSize: '13px' }}>
//                   <thead className="table-light text-muted">
//                     <tr>
//                       <th>Vessel Name</th><th>IMO Number</th><th>Type</th><th>GT</th><th>Area</th><th>Capacity / Rank</th><th>From</th><th>To</th><th>Months</th><th>Days</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {reviewContext.logs.map((log, i) => (
//                       <tr key={i}>
//                         <td className="fw-bold text-dark">{log.vessel_name}</td><td>{log.imo_number}</td><td>{log.vessel_type}</td><td>{log.gt}</td><td>{log.voyage_type}</td><td>{log.rank_held}</td><td>{new Date(log.from_date).toLocaleDateString()}</td><td>{new Date(log.to_date).toLocaleDateString()}</td><td className="fw-semibold text-dark">{log.months}</td><td className="fw-semibold text-dark">{log.days}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : <div className="text-muted small py-2">No past maritime voyage row indices found for this profile database context record.</div>}
//           </div>

//           {/* SECTION 3: DIGITAL ASSETS FILE VAULT AND CHECKLISTS */}
//           <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
//             <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-4" style={{ fontSize: '12px', color: '#64748b' }}>Checklist Digital Assets Document Audits Grid</h5>
//             <div className="table-responsive">
//               <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
//                 <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
//                   <tr>
//                     <th className="bg-transparent border-bottom pb-3">Document Criteria Details</th>
//                     <th className="bg-transparent border-bottom pb-3">Status</th>
//                     <th className="bg-transparent border-bottom pb-3" style={{ width: '280px' }}>Admin Correction Note</th>
//                     <th className="bg-transparent border-bottom pb-3 text-center" style={{ width: '130px' }}>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {reviewContext?.assets && reviewContext.assets.length > 0 ? (
//                     reviewContext.assets.map((asset) => {
//                       const isPending = asset.status === 'Pending';
//                       return (
//                         <tr key={asset.id}>
//                           <td className="py-3 border-light">
//                             <div className="fw-bold text-dark">{asset.type.toUpperCase()}</div>
//                             {asset.docNum && <small className="text-muted d-block font-monospace">Num: {asset.docNum} | Country: {asset.country || 'N/A'}</small>}
//                             {asset.filePath && (
//                               <button
//                                 type="button"
//                                 onClick={() => setPreviewAssetId(asset.id)}
//                                 className="btn btn-link p-0 text-primary small d-inline-flex align-items-center mt-1 border-0 bg-transparent shadow-none"
//                                 style={{ fontSize: '12px', textDecoration: 'none' }}
//                               >
//                                 <i className="bi bi-eye-fill me-1"></i> Quick View Preview
//                               </button>
//                             )}
//                           </td>
//                           <td className="py-3 border-light">
//                             <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getStatusBadgeClass(asset.status)}`}>{asset.status}</span>
//                           </td>
//                           <td className="py-3 border-light">
//                             {isPending ? (
//                               <input type="text" value={asset.note || ''} onChange={(e) => handleNoteTextMutation(asset.id, e.target.value)} className="form-control form-control-sm py-1.5 rounded-3 shadow-none text-dark" placeholder="Append comment note..." style={{ fontSize: '13px' }} />
//                             ) : <span className="text-secondary small fw-medium">{asset.note || '—'}</span>}
//                           </td>
//                           <td className="py-3 border-light text-center">
//                             {isPending ? (
//                               <div className="d-flex gap-1.5 justify-content-center">
//                                 <button type="button" disabled={actionProcessing[asset.id]} onClick={() => handleUpdateAssetStatus(asset.id, 'Approved')} className="btn btn-success btn-sm p-0 d-flex align-items-center justify-content-center rounded-2 shadow-none" style={{ width: '30px', height: '30px', backgroundColor: '#22c55e', border: 'none' }}><i className="bi bi-check-lg text-white"></i></button>
//                                 <button type="button" disabled={actionProcessing[asset.id]} onClick={() => handleUpdateAssetStatus(asset.id, 'Rejected')} className="btn btn-danger btn-sm p-0 d-flex align-items-center justify-content-center rounded-2 shadow-none" style={{ width: '30px', height: '30px', backgroundColor: '#ef4444', border: 'none' }}><i className="bi bi-x-lg text-white"></i></button>
//                               </div>
//                             ) : <span className="text-muted font-weight-bold fw-bold">—</span>}
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : <tr><td colSpan="4" className="text-center py-4 text-muted small"><i className="bi bi-folder-x fs-4 d-block mb-1"></i> Candidate has not added scanning attachments yet.</td></tr>}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//         </div>
//       </div>

//       {/* --- INLINE DOCUMENT PREVIEW WORKSPACE OVERLAY MODAL --- */}
//       {previewAssetId && (
//         <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 3000, backdropFilter: 'blur(4px)' }}>
//           <div className="card border-0 shadow-lg p-0 bg-white rounded-4 w-100 d-flex flex-column" style={{ maxWidth: '950px', height: '85vh' }}>
//             <div className="d-flex justify-content-between align-items-center p-3 border-bottom bg-light rounded-top-4">
//               <h6 className="fw-bold m-0 text-dark"><i className="bi bi-file-earmark-medical text-primary me-2"></i> Document Asset Sandbox Frame</h6>
//               <button type="button" onClick={() => setPreviewAssetId(null)} className="btn-close shadow-none"></button>
//             </div>
//             <div className="flex-grow-1 p-0 bg-secondary bg-opacity-10">
//               <iframe 
//                 src={`${apiUrl}/admin/view-doc/${previewAssetId}`} 
//                 className="w-100 h-100 border-0" 
//                 title="Document Verification Preview Layer"
//               />
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// }







import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';
import AdminSideBar from '../../components/AdminSideBar';
import AdminTopBar from '../../components/AdminTopBar';

export default function AdminDocReview() {
  // Destructure all possible variations of route parameter names to prevent undefined bugs
  const [ sendingReview, setSendingReview] = useState(false);
  const { candidateId, id, userId, candId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Administrator' };

  // Assignment with fallback: takes the first value that is not undefined
  const activeUserId = candidateId || id || userId || candId;

  // Workspace data container states
  const [reviewContext, setReviewContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionProcessing, setActionProcessing] = useState({});

  // State to track the asset currently being previewed in the modal
  const [previewAssetId, setPreviewAssetId] = useState(null);

  useEffect(() => {
    if (!activeUserId) {
      console.error("Could not extract a valid ID from the URL route parameters.");
      return;
    }

    const fetchReviewContext = async () => {
      try {
        // Direct request to the corrected backend route
        const response = await fetch(`${apiUrl}/admin/review-context/${activeUserId}`);
        const data = await response.json();
        if (response.ok && data.success) {
          setReviewContext(data.data);
        } else {
          console.error("Failed to load candidate profile collection data layers.");
        }
      } catch (error) {
        console.error("Network error during data synchronization:", error);
      }
      finally {
        setLoading(false);
      }
    };
    fetchReviewContext();
  }, [activeUserId]);

  // Handler for internal note text mutation in real time
  const handleNoteTextMutation = (assetId, text) => {
    setReviewContext(prev => ({
      ...prev,
      assets: prev.assets.map(asset => asset.id === assetId ? { ...asset, note: text } : asset)
    }));
  };

  // Dispatches status update (Approved/Rejected) to the API
  const handleUpdateAssetStatus = async (assetId, targetStatus) => {
    const assetObj = reviewContext.assets.find(a => a.id === assetId);
    setActionProcessing(prev => ({ ...prev, [assetId]: true }));

    try {
      const response = await fetch(`${apiUrl}/admin/verify-doc`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: assetId,
          status: targetStatus,
          adminNote: assetObj.note || (targetStatus === 'Approved' ? 'Valid and verified' : 'Rejected document criteria')
        })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        // Reflect change inside local hooks following successful server confirmation
        setReviewContext(prev => ({
          ...prev,
          assets: prev.assets.map(asset => asset.id === assetId ? { ...asset, status: targetStatus } : asset)
        }));
      } else {
        alert(data.error || "Verification pipeline adjustment fault.");
      }
    } catch (error) {
      console.error(error);
      alert("Transmission failure while adjusting database parameters.");
    } finally {
      setActionProcessing(prev => ({ ...prev, [assetId]: false }));
    }
  };

  // Handler to trigger sending the final review summary email to the candidate
  const handleSendFinalReviewEmail = async () => {
    try {
      setSendingReview(true);
      
      const response = await fetch(
        `${apiUrl}/admin/send-review-summary`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: activeUserId
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        alert('Final review email sent successfully.');
      } else {
        alert(data.error || 'Failed to send email.');
      }
    } catch (err) {
      console.error(err);
      alert('Error sending email.');
    }finally{
      setSendingReview(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Approved': return 'bg-success text-success bg-opacity-10 border border-success border-opacity-25';
      case 'Pending': return 'bg-warning text-warning bg-opacity-10 border border-warning border-opacity-25';
      case 'Rejected': return 'bg-danger text-danger bg-opacity-10 border border-danger border-opacity-25';
      default: return 'bg-light text-secondary border';
    }
  };

  const parseJsonAddress = (addrString) => {
    try { if (!addrString) return {}; return typeof addrString === 'string' ? JSON.parse(addrString) : addrString; } catch { return {}; }
  };

  const adminInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'AD';

  if (loading) {
    return (
      <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <AdminSideBar />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted small">
          <span className="spinner-border spinner-border-sm me-2"></span>Compiling full candidate folder profiles...
        </div>
      </div>
    );
  }

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* <AdminSideBar /> */}
      <AdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>

        {/* Top Navbar */}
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

        {/* Main Workspace Dashboard Canvas Area */}
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>

          <div className="mb-4 d-flex justify-content-between align-items-center">
            <div>
              <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '24px' }}>Verification Workspace Terminal</h2>
              <p className="text-muted small m-0 mt-0.5">Audit complete candidate textual form details parameters side-by-side with file repositories</p>
            </div>
            <button onClick={() => navigate('/admin/candidates')} className="btn btn-sm btn-outline-secondary px-3 py-2 fw-semibold rounded-3"><i className="bi bi-arrow-left me-1.5"></i> Back to Roster</button>
          </div>

          {/* SECTION 1: BIOMETRIC & PERSONAL TEXT DETAILS */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4">
            <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-3.5" style={{ fontSize: '12px', color: '#64748b' }}>Candidate Registration Biomaterial Records</h5>
            <div className="row g-3 small text-start">
              <div className="col-md-4"><strong>Full Name:</strong> <span className="text-secondary">{reviewContext?.profile?.title} {reviewContext?.profile?.first_names} {reviewContext?.profile?.surname}</span></div>
              <div className="col-md-4"><strong>Email:</strong> <span className="text-secondary">{reviewContext?.profile?.email}</span></div>
              <div className="col-md-4"><strong>Nationality:</strong> <span className="text-secondary">{reviewContext?.profile?.nationality}</span></div>
              <div className="col-md-4"><strong>Date of Birth:</strong> <span className="text-secondary">{reviewContext?.profile?.dob ? new Date(reviewContext.profile.dob).toLocaleDateString() : 'N/A'}</span></div>
              <div className="col-md-4"><strong>Target Endorsement:</strong> <span className="text-primary fw-bold">{reviewContext?.profile?.cert_type}</span></div>
              <div className="col-md-4"><strong>SMarT Cadet Funding Status:</strong> <span className="text-secondary">{reviewContext?.profile?.smart_funding}</span></div>
            </div>
            <hr className="my-3.5" />
            <div className="row g-3 small text-start">
              <div className="col-md-6">
                <span className="fw-bold text-dark d-block mb-1">Return Mailing Address</span>
                {(() => {
                  const r = parseJsonAddress(reviewContext?.profile?.return_address);
                  return r.line1 ? <div className="text-muted">{r.line1}, {r.city}, {r.postcode}, {r.country}</div> : 'Not provided';
                })()}
              </div>
              <div className="col-md-6">
                <span className="fw-bold text-dark d-block mb-1">Home Connection Details</span>
                {(() => {
                  const h = parseJsonAddress(reviewContext?.profile?.home_address);
                  return h.line1 ? <div className="text-muted">{h.line1}, {h.city} {h.phone && `| Tel: ${h.phone}`}</div> : 'Not provided';
                })()}
              </div>
            </div>
          </div>

          {/* SECTION 2: VOYAGE HISTORY DATA GRID (SEA SERVICE DAYS) */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4">
            <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-3" style={{ fontSize: '12px', color: '#64748b' }}>Sea Service Voyage Matrix Logbook Entries</h5>
            {reviewContext?.logs && reviewContext.logs.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-bordered table-sm align-middle small m-0 text-nowrap" style={{ fontSize: '13px' }}>
                  <thead className="table-light text-muted">
                    <tr>
                      <th>Vessel Name</th><th>IMO Number</th><th>Type</th><th>GT</th><th>Area</th><th>Capacity / Rank</th><th>From</th><th>To</th><th>Months</th><th>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewContext.logs.map((log, i) => (
                      <tr key={i}>
                        <td className="fw-bold text-dark">{log.vessel_name}</td><td>{log.imo_number}</td><td>{log.vessel_type}</td><td>{log.gt}</td><td>{log.voyage_type}</td><td>{log.rank_held}</td><td>{new Date(log.from_date).toLocaleDateString()}</td><td>{new Date(log.to_date).toLocaleDateString()}</td><td className="fw-semibold text-dark">{log.months}</td><td className="fw-semibold text-dark">{log.days}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="text-muted small py-2">No past maritime voyage row indices found for this profile database context record.</div>}
          </div>

          {/* SECTION 3: DIGITAL ASSETS FILE VAULT AND CHECKLISTS */}
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            <h5 className="fw-bold text-dark text-uppercase tracking-wider mb-4" style={{ fontSize: '12px', color: '#64748b' }}>Checklist Digital Assets Document Audits Grid</h5>
            <div className="table-responsive">
              <table className="table align-middle m-0" style={{ fontSize: '14px' }}>
                <thead className="table-light text-uppercase text-muted" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  <tr>
                    <th className="bg-transparent border-bottom pb-3">Document Criteria Details</th>
                    <th className="bg-transparent border-bottom pb-3">Status</th>
                    <th className="bg-transparent border-bottom pb-3" style={{ width: '280px' }}>Admin Correction Note</th>
                    <th className="bg-transparent border-bottom pb-3 text-center" style={{ width: '130px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviewContext?.assets && reviewContext.assets.length > 0 ? (
                    reviewContext.assets.map((asset) => {
                      const isPending = asset.status === 'Pending';
                      return (
                        <tr key={asset.id}>
                          <td className="py-3 border-light">
                            <div className="fw-bold text-dark">{asset.type.toUpperCase()}</div>
                            {asset.docNum && <small className="text-muted d-block font-monospace">Num: {asset.docNum} | Country: {asset.country || 'N/A'}</small>}
                            {asset.filePath && (
                              <button
                                type="button"
                                onClick={() => setPreviewAssetId(asset.id)}
                                className="btn btn-link p-0 text-primary small d-inline-flex align-items-center mt-1 border-0 bg-transparent shadow-none"
                                style={{ fontSize: '12px', textDecoration: 'none' }}
                              >
                                <i className="bi bi-eye-fill me-1"></i> Quick View Preview
                              </button>
                            )}
                          </td>
                          <td className="py-3 border-light">
                            <span className={`badge px-2.5 py-1.5 rounded-3 fw-semibold ${getStatusBadgeClass(asset.status)}`}>{asset.status}</span>
                          </td>
                          <td className="py-3 border-light">
                            {isPending ? (
                              <input type="text" value={asset.note || ''} onChange={(e) => handleNoteTextMutation(asset.id, e.target.value)} className="form-control form-control-sm py-1.5 rounded-3 shadow-none text-dark" placeholder="Append comment note..." style={{ fontSize: '13px' }} />
                            ) : <span className="text-secondary small fw-medium">{asset.note || '—'}</span>}
                          </td>
                          <td className="py-3 border-light text-center">
                            {isPending ? (
                              <div className="d-flex gap-1.5 justify-content-center">
                                <button type="button" disabled={actionProcessing[asset.id]} onClick={() => handleUpdateAssetStatus(asset.id, 'Approved')} className="btn btn-success btn-sm p-0 d-flex align-items-center justify-content-center rounded-2 shadow-none" style={{ width: '30px', height: '30px', backgroundColor: '#22c55e', border: 'none' }}><i className="bi bi-check-lg text-white"></i></button>
                                <button type="button" disabled={actionProcessing[asset.id]} onClick={() => handleUpdateAssetStatus(asset.id, 'Rejected')} className="btn btn-danger btn-sm p-0 d-flex align-items-center justify-content-center rounded-2 shadow-none" style={{ width: '30px', height: '30px', backgroundColor: '#ef4444', border: 'none' }}><i className="bi bi-x-lg text-white"></i></button>
                              </div>
                            ) : <span className="text-muted font-weight-bold fw-bold">—</span>}
                          </td>
                        </tr>
                      );
                    })
                  ) : <tr><td colSpan="4" className="text-center py-4 text-muted small"><i className="bi bi-folder-x fs-4 d-block mb-1"></i> Candidate has not added scanning attachments yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          {/* Send Final Review Email Button */}
          <div className="mt-4 text-end">
            <button
                type="button"
                className="btn btn-primary px-4"
                onClick={handleSendFinalReviewEmail}
                disabled={sendingReview}
              >
              {sendingReview ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Sending...
                </>
              ) : (
                <>
                  <i className="bi bi-envelope-fill me-2"></i>
                  Send Review
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* --- INLINE DOCUMENT PREVIEW WORKSPACE OVERLAY MODAL --- */}
      {previewAssetId && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 3000, backdropFilter: 'blur(4px)' }}>
          <div className="card border-0 shadow-lg p-0 bg-white rounded-4 w-100 d-flex flex-column" style={{ maxWidth: '950px', height: '85vh' }}>
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom bg-light rounded-top-4">
              <h6 className="fw-bold m-0 text-dark"><i className="bi bi-file-earmark-medical text-primary me-2"></i> Document Asset Sandbox Frame</h6>
              <button type="button" onClick={() => setPreviewAssetId(null)} className="btn-close shadow-none"></button>
            </div>
            <div className="flex-grow-1 p-0 bg-secondary bg-opacity-10">
              <iframe
                src={`${apiUrl}/admin/view-doc/${previewAssetId}`}
                className="w-100 h-100 border-0"
                title="Document Verification Preview Layer"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}