// import { useState, useEffect } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { apiUrl } from "./../../../URL";
// import SeafarerTopBar from '../../components/SeafarerTopBar';

// export default function SeafarerDocuments() {
//   const navigate = useNavigate();
//   const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'John Doe' };

//   // --- Gatekeeping Access States ---
//   const [hasPaid, setHasPaid] = useState(false);
//   const [checkingPaymentStatus, setCheckingPaymentStatus] = useState(true);
//   const [processingGateway, setProcessingGateway] = useState(false);

//   // --- Terms & Conditions Modal Overlay Controls ---
//   const [isChecked, setIsChecked] = useState(false);
//   const [showTermsModal, setShowTermsModal] = useState(false);

//   // --- Form Input & Options Tiers States ---
//   const [rankList, setRankList] = useState([]);
//   const [selectedCheckoutRank, setSelectedCheckoutRank] = useState('');
//   const [submittingForm, setSubmittingForm] = useState(false);

//   // Core Form Data State Containers
//   const [personalDetails, setPersonalDetails] = useState({
//     certType: '', gocNumber: '', title: '', surname: '', firstNames: '', dob: '', sex: 'Male', placeOfBirth: '', countryOfBirth: '', nationality: '', smartFunding: 'No', sponsorEmail: ''
//   });

//   const [addresses, setAddresses] = useState({
//     returnLine1: '', returnLine2: '', returnCity: '', returnState: '', returnPostcode: '', returnCountry: '',
//     homeLine1: '', homeLine2: '', homeCity: '', homeState: '#f8fafc', homePostcode: '', homeCountry: '', email: '', phone: ''
//   });

//   const [cocs, setCocs] = useState([
//     { id: Date.now(), cocNumber: '', issueDate: '', expiryDate: '', country: '', rawFile: null, fileName: '' }
//   ]);
  
//   const [seaService, setSeaService] = useState([
//     { id: Date.now(), vesselName: '', imoNumber: '', type: '', gt: '', voyage: '', rank: '', from: '', to: '', months: '', days: '' }
//   ]);

//   const [staticFilesChecklist, setStaticFilesChecklist] = useState({
//     passport_doc: null, medical_fit: null, discharge_book_scan: null, testimonials_pack: null, stcw_efa: null, stcw_pssr: null, stcw_fpff: null, stcw_pst: null
//   });

//   // --- RUN CLEARANCE VERIFICATION AND DICTIONARIES ON MOUNT ---
//   useEffect(() => {
//     const verifyAccessPipeline = async () => {
//       try {
//         // 1. Check if this candidate has an approved transaction in the payments table
//         const paymentCheck = await fetch(`${apiUrl}/seafarer/check-payment-clearance/${user.id}`);
//         const paymentData = await paymentCheck.json();
        
//         if (paymentCheck.ok && paymentData.hasPaid) {
//           setHasPaid(true);
//           setPersonalDetails(prev => ({ ...prev, certType: paymentData.rank || '' }));
          
//           // 2. If paid, compile the available qualification ranks list
//           const ranksResponse = await fetch(`${apiUrl}/seafarer/get-available-ranks`);
//           const ranksData = await ranksResponse.json();
//           if (ranksResponse.ok && ranksData.success) {
//             setRankList(ranksData.ranks);
//           }
//         } else {
//           setHasPaid(false);
//           // Load ranks anyway just for the upfront checkout selection dropdown
//           const ranksResponse = await fetch(`${apiUrl}/seafarer/get-available-ranks`);
//           const ranksData = await ranksResponse.json();
//           if (ranksResponse.ok && ranksData.success) {
//             setRankList(ranksData.ranks);
//           }
//         }
//       } catch (err) {
//         console.error("System access verification clearance dropped:", err);
//       } finally {
//         setCheckingPaymentStatus(false);
//       }
//     };
    
//     if (user.id) {
//       verifyAccessPipeline();
//     } else {
//       setCheckingPaymentStatus(false);
//     }
//   }, [user.id]);

//   // Dynamic Row Handlers
//   const handleAddRow = (setter, targetArray) => setter([...targetArray, { id: Date.now(), cocNumber: '', issueDate: '', expiryDate: '', country: '', rawFile: null, fileName: '' }]);
//   const handleRemoveRow = (setter, targetArray, id) => { if (targetArray.length > 1) setter(targetArray.filter(item => item.id !== id)); };
//   const handleFieldChange = (setter, targetArray, id, field, value) => {
//     setter(targetArray.map(item => item.id === id ? { ...item, [field]: value } : item));
//   };

//   const handlePriorCocFileChange = (e, rowId) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     setCocs(cocs.map(item => item.id === rowId ? { ...item, rawFile: file, fileName: file.name } : item));
//   };

//   const handleMandatoryFileChange = (e, docCode) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     setStaticFilesChecklist(prev => ({ ...prev, [docCode]: file }));
//   };

//   const handleModalAcceptConfirmation = () => {
//     setIsChecked(true);
//     setShowTermsModal(false);
//   };

//   // =========================================================================
//   // 💳 PHASE 1 WORKFLOW: UPFRONT STRIPE INITIALIZATION CHECKOUT
//   // =========================================================================
//   const handleLaunchUpfrontPayment = async (e) => {
//     e.preventDefault();
//     if (!selectedCheckoutRank) {
//       alert("Please select your targeted endorsement capacity rank before clearing fees.");
//       return;
//     }
//     if (!isChecked) {
//       alert("You must explicitly review and accept our statutory terms of use first.");
//       return;
//     }

//     try {
//       setProcessingGateway(true);
//       const response = await fetch(`${apiUrl}/seafarer/initialize-checkout-session`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           userId: user.id,
//           rank: selectedCheckoutRank
//         })
//       });

//       const data = await response.json();
//       if (response.ok && data.stripeCheckoutUrl) {
//         window.location.href = data.stripeCheckoutUrl;
//       } else {
//         alert(data.error || "Failed generating checkout session secure parameters.");
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Network drop dialing initialization gateways.");
//     } finally {
//       setProcessingGateway(false);
//     }
//   };

//   // =========================================================================
//   // 📝 PHASE 2 WORKFLOW: SUBMIT COMPLETED FORM DATA (POST-PAYMENT ACCESSED)
//   // =========================================================================
//   const handleFinalFormSubmission = async (e) => {
//     e.preventDefault();
//     try {
//       setSubmittingForm(true);

//       const carrierBody = new FormData();
//       carrierBody.append('userId', user.id);
//       carrierBody.append('personalDetails', JSON.stringify(personalDetails));
//       carrierBody.append('addresses', JSON.stringify({
//         returnAddress: {
//           line1: addresses.returnLine1, line2: addresses.returnLine2, city: addresses.returnCity, state: addresses.returnState, postcode: addresses.returnPostcode, country: addresses.returnCountry
//         },
//         homeAddress: {
//           line1: addresses.homeLine1, line2: addresses.homeLine2, city: addresses.homeCity, state: addresses.homeState, postcode: addresses.homePostcode, country: addresses.homeCountry
//         }
//       }));
//       carrierBody.append('seaService', JSON.stringify(seaService));

//       Object.keys(staticFilesChecklist).forEach(key => {
//         if (staticFilesChecklist[key]) {
//           carrierBody.append(key, staticFilesChecklist[key]);
//         }
//       });

//       const cocsMetadataCollection = [];
//       cocs.forEach(row => {
//         if (row.rawFile) {
//           carrierBody.append('prior_coc_files', row.rawFile);
//           cocsMetadataCollection.push({
//             cocNumber: row.cocNumber, issueDate: row.issueDate, expiryDate: row.expiryDate, country: row.country
//           });
//         }
//       });
//       carrierBody.append('priorCocsData', JSON.stringify(cocsMetadataCollection));

//       const response = await fetch(`${apiUrl}/seafarer/submit-paid-application`, {
//         method: 'POST',
//         body: carrierBody
//       });
      
//       const data = await response.json();
//       if (response.ok && data.success) {
//         alert("Application documents and logs uploaded successfully!");
//         navigate('/seafarer/dashboard');
//       } else {
//         alert(data.error || "Submission processing fault.");
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Network exception uploading data packages.");
//     } finally {
//       setSubmittingForm(false);
//     }
//   };

//   // --- LOADING PLACEHOLDER TERMINAL SCREEN ---
//   if (checkingPaymentStatus) {
//     return (
//       <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
//         <SeafarerTopBar />
//         <div className="d-flex flex-column align-items-center justify-content-center text-center" style={{ height: '75vh' }}>
//           <div className="spinner-border text-primary mb-3" role="status"></div>
//           <h5 className="fw-bold text-dark">Verifying Clearance Profiles...</h5>
//           <p className="text-muted small">Checking secure database layers for paid statutory application receipts.</p>
//         </div>
//       </div>
//     );
//   }

//   // --- 🔒 VIEW A: RENDER GATEKEEPER CARD IF PAYMENT LACKS CLEARANCE ---
//   if (!hasPaid) {
//     return (
//       <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
//         <SeafarerTopBar />
//         <div className="p-4 mx-auto w-100" style={{ maxWidth: '600px', marginTop: '40px' }}>
          
//           <div className="card border-0 shadow p-5 rounded-4 bg-white text-center">
//             <div className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 text-primary" style={{ width: '70px', height: '70px' }}>
//               <i className="bi bi-shield-lock-fill" style={{ fontSize: '32px' }}></i>
//             </div>

//             <h3 className="fw-bold text-dark mb-2">Registration Terminal Locked</h3>
//             <p className="text-muted small mb-4 px-2">
//               To proceed with your MSF dynamic endorsement profile submission, you must clear the processing fee upfront via Stripe secure gateways.
//             </p>

//             <form onSubmit={handleLaunchUpfrontPayment} className="text-start">
//               <div className="mb-4">
//                 <label className="form-label small fw-bold text-muted uppercase">1. Choose Intended Endorsement Tier</label>
//                 <select 
//                   className="form-select py-2.5 border-light-subtle bg-light bg-opacity-50 fw-medium text-dark"
//                   style={{ fontSize: '14px' }}
//                   value={selectedCheckoutRank}
//                   onChange={(e) => setSelectedCheckoutRank(e.target.value)}
//                   required
//                 >
//                   <option value="" disabled>-- Click to expand tiers list --</option>
//                   {rankList.map(rank => (
//                     <option key={rank.rank_id} value={rank.rank_text}>{rank.rank_text}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className="bg-light p-3 rounded-3 mb-4 border text-start">
//                 <div className="d-flex justify-content-between mb-1.5 small text-muted">
//                   <span>Application processing surcharge:</span>
//                   <span className="fw-semibold text-dark">$150.00</span>
//                 </div>
//                 <div className="d-flex justify-content-between small text-muted">
//                   <span>Flag State Registry Assessment:</span>
//                   <span className="text-success fw-bold">FREE</span>
//                 </div>
//                 <hr className="my-2" />
//                 <div className="d-flex justify-content-between fw-bold text-dark fs-5">
//                   <span>Total Due Upfront:</span>
//                   <span className="text-primary">$150.00</span>
//                 </div>
//               </div>

//               <div className="border-top pt-3 mb-3 text-center">
//                 <span onClick={() => setShowTermsModal(true)} className="text-primary fw-bold small" style={{ cursor: 'pointer' }}>
//                   Read Solent Maritime Terms & Refund Policies ➔
//                 </span>
//               </div>

//               <div className="form-check d-flex align-items-start mb-4 bg-light p-2.5 rounded-3 border">
//                 <input type="checkbox" id="upfrontTermsCheck" className="form-check-input shadow-none mt-1 me-2.5" checked={isChecked} onChange={(e) => setIsChecked(e.target.checked)} style={{ cursor: 'pointer' }} />
//                 <label htmlFor="upfrontTermsCheck" className="form-check-label text-dark fw-semibold small" style={{ cursor: 'pointer', userSelect: 'none' }}>
//                   I agree to all non-refundable processing surcharge parameters.
//                 </label>
//               </div>

//               <button
//                 type="submit"
//                 disabled={processingGateway || !isChecked}
//                 className="btn btn-primary w-100 py-2.5 fw-bold text-white rounded-3 border-0"
//                 style={{ backgroundColor: '#2563eb', opacity: !isChecked ? 0.6 : 1 }}
//               >
//                 {processingGateway ? (
//                   <>
//                     <span className="spinner-border spinner-border-sm me-2"></span>
//                     Launching Stripe Gateway...
//                   </>
//                 ) : (
//                   'Proceed to Secure Checkout ($150.00) ➔'
//                 )}
//               </button>
//             </form>
//           </div>
//         </div>

//         {/* CONTRACT TERMS MODAL OVERLAY */}
//         {showTermsModal && (
//           <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
//             <div className="card border-0 shadow-lg p-4 bg-white rounded-4 w-100 mx-3 text-start position-relative" style={{ maxWidth: '650px' }}>
//               <button type="button" className="btn-close position-absolute top-0 end-0 mt-3 me-3 shadow-none" onClick={() => setShowTermsModal(false)}></button>
//               <div className="border-bottom pb-2 mb-3 mt-1 text-center">
//                 <h5 className="fw-bold text-dark m-0">Statutory Terms & Conditions</h5>
//                 <span className="text-muted font-monospace small">Solent Maritime Group Ltd • Version 1.0</span>
//               </div>
//               <div className="border rounded-3 p-3 bg-light mb-4 text-secondary overflow-auto font-monospace" style={{ maxHeight: '240px', fontSize: '12px' }}>
//                 <p className="fw-bold text-dark border-bottom pb-1">CANCELLATION AND REFUND POLICY</p>
//                 <p className="fw-bold text-dark border-bottom pb-1">1. INTRODUCTION</p>
//                 <p>These Terms and Conditions (“Terms”) govern the use of services, websites, digital platforms, consultancy services, training programmes, learning management systems, applications, content, and related services provided by Solent Maritime Ltd (“Holding Company”), Solent Maritime Academy Ltd (“SMA”), and Solent Marine Consultants Ltd (“SMC”). Together referred to as the “Group”, “we”, “our”, or “us”. By accessing, browsing, registering with, or purchasing from our portals, you agree to be bound by these Terms.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">2. COMPANY DETAILS</p>
//                 <p className="m-0"><strong>Holding Company:</strong> Solent Maritime Ltd. Registered in England & Wales. Company no. 16952079</p>
//                 <p className="m-0"><strong>SMA:</strong> Solent Maritime Academy Ltd. Registered in England & Wales. Company No. 16876792</p>
//                 <p className="mb-2"><strong>SMC:</strong> Solent Marine Consultants Ltd. Registered in England & Wales. Company No. 13267075</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">3. DEFINITIONS</p>
//                 <p>“User” means any entity using our services. “Client” means any company, operator, training participant, or customer purchasing services. “Platform” means any LMS, portal, or digital infrastructure operated by the Group.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">4. ELIGIBILITY</p>
//                 <p>By registering, you confirm you are at least 18 years of age or possess legal guardian consent, hold the absolute authority to execute contracts, and warrant that all provided configuration information is accurate.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">5. SCOPE OF SERVICES</p>
//                 <p>SMA provides online maritime training courses, virtual classrooms, and professional certification support. SMC provides marine consultancy, safety audits, inspections, risk assessments, and maritime operational support deliverables.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">6. REGISTRATION AND ACCOUNTS</p>
//                 <p>Users must maintain account log credentials confidential. We reserve the absolute right to suspend or terminate account blocks immediately where fraudulent document manipulations, falsification, or breaches occur.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">7. COURSE BOOKINGS AND ENROLMENT</p>
//                 <p>Bookings are strictly subject to slot availability, payment confirmation, and verification of compliance with mandatory international training prerequisites.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">8. FEES, PAYMENTS, AND TAXES</p>
//                 <p>All fees are stated in GBP unless explicitly altered. Payment must be cleared in full before platform or system clearance options unlock.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">9. CANCELLATION AND REFUND POLICY</p>
//                 <p><strong>Digital Content:</strong> Where immediate access to online systems is granted, the user acknowledges cancellation rights are lost once delivery commences. **All processing fees are entirely non-refundable** after access or file audit commencement logs launch.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">10. CERTIFICATION AND PROFESSIONAL RECOGNITION</p>
//                 <p>Completion of a course module confirms participation or completion metrics only. Clients remain independently responsible for verifying regulatory acceptance checks with employers, maritime administrations, or flag states.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">11. USER RESPONSIBILITIES</p>
//                 <p>Users shall not share login profiles, redistribute copyrighted materials, reverse-engineer software structures, or provide falsified operational qualifications/documents.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">12. INTELLECTUAL PROPERTY RIGHTS</p>
//                 <p>All training materials, system configurations, logos, deliverables, and LMS tools remain the exclusive property of the Solent Maritime Group or its explicit licensors.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">13. DATA PROTECTION AND PRIVACY</p>
//                 <p>We process personal biological metrics, credentials, identification docs, and results in compliance with the UK GDPR, Data Protection Act 2018, and standard encryption security policies.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">14. LIABILITY AND WARRANTY LIMITATIONS</p>
//                 <p>Services are strictly provided on an "as is" parameters basis. The Group assumes no operational command responsibility over client vessels. Maximum aggregate liability under any circumstances shall not surpass the precise specific balance amounts paid by the client.</p>

//                 <p className="fw-bold text-dark border-bottom pb-1 mt-3">15. GOVERNING LAW AND JURISDICTION</p>
//                 <p>These Terms shall be exclusively governed, monitored, and construed in accordance with the laws of England and Wales. The courts of England and Wales hold absolute exclusive judicial jurisdiction.</p>
//               </div>
//               <div className="d-flex gap-2 justify-content-end border-top pt-3">
//                 <button type="button" onClick={() => setShowTermsModal(false)} className="btn btn-sm btn-light border px-4 py-2 rounded-3 text-muted fw-semibold">Close</button>
//                 <button type="button" onClick={handleModalAcceptConfirmation} className="btn btn-sm btn-primary px-4 py-2 rounded-3 text-white border-0" style={{ backgroundColor: '#2563eb' }}>✓ Accept Policies</button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   }

//   // --- 🔓 VIEW B: UNLOCKED STANDARD FORM (RENDERS ONLY IF PAID) ---
//   return (
//     <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
//       <SeafarerTopBar />

//       <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
//         <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>
          
//           <div className="alert bg-success bg-opacity-10 border-success border-opacity-25 text-success p-3 rounded-4 mb-4 d-flex align-items-center justify-content-between text-start">
//             <div className="d-flex align-items-center">
//               <i className="bi bi-patch-check-fill fs-4 me-3"></i>
//               <div>
//                 <strong className="d-block">Payment Clearance Verified!</strong>
//                 <span className="small text-success-emphasis">Upfront endorsement processing allocation cleared. You can now compile and deploy your physical document packages.</span>
//               </div>
//             </div>
//             <span className="badge bg-success text-white px-3 py-1.5 rounded-pill font-monospace small">UNLOCKED</span>
//           </div>

//           <form onSubmit={handleFinalFormSubmission}>

//             {/* CARD 1: APPLIED ENDORSEMENT TIER INFO (READ-ONLY AS PRE-SELECTED) */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <h5 className="fw-bold mb-2 text-dark uppercase" style={{ fontSize: '14px', color: '#64748b' }}>1. Targeted Endorsement Tier Context</h5>
//               <div className="row g-3">
//                 <div className="col-md-6">
//                   <label className="form-label small fw-bold text-muted">Endorsement Capacity Rank</label>
//                   <input type="text" className="form-control bg-light fw-bold text-dark py-2.5 shadow-none" value={personalDetails.certType} readOnly />
//                 </div>
//                 <div className="col-md-6">
//                   <label className="form-label small fw-bold text-muted">GMDSS First Time / Upgrade Accommodations</label>
//                   <input type="text" value={personalDetails.gocNumber} onChange={(e) => setPersonalDetails({...personalDetails, gocNumber: e.target.value})} className="form-control py-2.5" placeholder="Provide GOC Number or Course details if applicable" />
//                 </div>
//               </div>
//             </div>

//             {/* CARD 2: BIOMETRIC DETAILS */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>2. Personal Biometric Identification Details</h5>
//               <div className="row g-3">
//                 <div className="col-md-2"><label className="form-label small fw-bold text-muted">Title</label><input type="text" className="form-control" placeholder="Mr/Capt" value={personalDetails.title} onChange={(e) => setPersonalDetails({...personalDetails, title: e.target.value})} /></div>
//                 <div className="col-md-5"><label className="form-label small fw-bold text-muted">Surname / Family Name</label><input type="text" className="form-control" value={personalDetails.surname} onChange={(e) => setPersonalDetails({...personalDetails, surname: e.target.value})} required /></div>
//                 <div className="col-md-5"><label className="form-label small fw-bold text-muted">First Name(s) in Full</label><input type="text" className="form-control" value={personalDetails.firstNames} onChange={(e) => setPersonalDetails({...personalDetails, firstNames: e.target.value})} required /></div>
//                 <div className="col-md-3"><label className="form-label small fw-bold text-muted">Date of Birth</label><input type="date" className="form-control" value={personalDetails.dob} onChange={(e) => setPersonalDetails({...personalDetails, dob: e.target.value})} required /></div>
//                 <div className="col-md-3"><label className="form-label small fw-bold text-muted">Sex</label><select className="form-select" value={personalDetails.sex} onChange={(e) => setPersonalDetails({...personalDetails, sex: e.target.value})}><option value="Male">Male</option><option value="Female">Female</option></select></div>
//                 <div className="col-md-3"><label className="form-label small fw-bold text-muted">Place of Birth</label><input type="text" className="form-control" value={personalDetails.placeOfBirth} onChange={(e) => setPersonalDetails({...personalDetails, placeOfBirth: e.target.value})} /></div>
//                 <div className="col-md-3"><label className="form-label small fw-bold text-muted">Nationality</label><input type="text" className="form-control" value={personalDetails.nationality} onChange={(e) => setPersonalDetails({...personalDetails, nationality: e.target.value})} /></div>
//               </div>
//             </div>

//             {/* CARD 3: ADDRESSES */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <div className="row g-4">
//                 <div className="col-md-6 border-end border-light">
//                   <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>3. Return Delivery Address</h5>
//                   <div className="row g-2">
//                     <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 1" value={addresses.returnLine1} onChange={(e) => setAddresses({...addresses, returnLine1: e.target.value})} required /></div>
//                     <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 2 (Optional)" value={addresses.returnLine2} onChange={(e) => setAddresses({...addresses, returnLine2: e.target.value})} /></div>
//                     <div className="col-md-6"><input type="text" className="form-control" placeholder="Town/City" value={addresses.returnCity} onChange={(e) => setAddresses({...addresses, returnCity: e.target.value})} required /></div>
//                     <div className="col-md-6"><input type="text" className="form-control" placeholder="Postcode/ZIP" value={addresses.returnPostcode} onChange={(e) => setAddresses({...addresses, returnPostcode: e.target.value})} required /></div>
//                   </div>
//                 </div>
//                 <div className="col-md-6">
//                   <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>4. Home Address & Communication Details</h5>
//                   <div className="row g-2">
//                     <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 1" value={addresses.homeLine1} onChange={(e) => setAddresses({...addresses, homeLine1: e.target.value})} required /></div>
//                     <div className="col-md-6"><input type="email" className="form-control" placeholder="Contact Email" value={addresses.email} onChange={(e) => setAddresses({...addresses, email: e.target.value})} required /></div>
//                     <div className="col-md-6"><input type="text" className="form-control" placeholder="Telephone Number" value={addresses.phone} onChange={(e) => setAddresses({...addresses, phone: e.target.value})} required /></div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* CARD 4: PRIOR COCS */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>5. Prior Competency Endorsements Held</h5>
//               {cocs.map((coc) => (
//                 <div className="row g-3 align-items-end mb-3 border-bottom pb-3" key={coc.id}>
//                   <div className="col-md-3"><label className="form-label small fw-bold text-muted">CoC Number</label><input type="text" className="form-control" value={coc.cocNumber} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'cocNumber', e.target.value)} /></div>
//                   <div className="col-md-3"><label className="form-label small fw-bold text-muted">Expiry Date</label><input type="date" className="form-control" value={coc.expiryDate} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'expiryDate', e.target.value)} /></div>
//                   <div className="col-md-2"><label className="form-label small fw-bold text-muted">Country of Issue</label><input type="text" className="form-control" value={coc.country} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'country', e.target.value)} /></div>
//                   <div className="col-md-3">
//                     <input type="file" id={`coc-${coc.id}`} className="d-none" onChange={(e) => handlePriorCocFileChange(e, coc.id)} />
//                     <div onClick={() => document.getElementById(`coc-${coc.id}`).click()} className="form-control text-muted text-center border-dashed p-2" style={{ borderStyle: 'dashed', cursor: 'pointer' }}>
//                       <i className="bi bi-cloud-arrow-up text-primary me-2"></i>{coc.fileName ? coc.fileName : 'Choose Scan File'}
//                     </div>
//                   </div>
//                   <div className="col-md-1"><button type="button" disabled={cocs.length === 1} onClick={() => handleRemoveRow(setCocs, cocs, coc.id)} className="btn btn-outline-danger btn-sm"><i className="bi bi-trash"></i></button></div>
//                 </div>
//               ))}
//               <div onClick={() => handleAddRow(setCocs, cocs)} className="text-primary fw-semibold small mt-2" style={{ cursor: 'pointer' }}><i className="bi bi-plus-circle me-1"></i> Add Another Prior CoC Record</div>
//             </div>

//             {/* CARD 5: SEA SERVICE HISTORY LEDGER */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <h5 className="fw-bold mb-1 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>6. Official Sea Service Verification Records Ledger</h5>
//               <div className="table-responsive mt-3">
//                 <table className="table table-bordered text-nowrap align-middle small">
//                   <thead className="table-light text-uppercase text-muted" style={{ fontSize: '10px' }}>
//                     <tr><th>Vessel Name</th><th>IMO Number</th><th>Type</th><th>GT</th><th>Voyage</th><th>Capacity / Rank</th><th>From Date</th><th>To Date</th><th>Months</th><th>Days</th><th>Action</th></tr>
//                   </thead>
//                   <tbody>
//                     {seaService.map((row) => (
//                       <tr key={row.id}>
//                         <td><input type="text" className="form-control form-control-sm" value={row.vesselName} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'vesselName', e.target.value)} style={{ width: '110px' }} /></td>
//                         <td><input type="text" className="form-control form-control-sm" value={row.imoNumber} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'imoNumber', e.target.value)} style={{ width: '90px' }} /></td>
//                         <td><input type="text" className="form-control form-control-sm" value={row.type} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'type', e.target.value)} style={{ width: '100px' }} /></td>
//                         <td><input type="number" className="form-control form-control-sm" value={row.gt} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'gt', e.target.value)} style={{ width: '70px' }} /></td>
//                         <td><input type="text" className="form-control form-control-sm" value={row.voyage} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'voyage', e.target.value)} style={{ width: '65px' }} /></td>
//                         <td><input type="text" className="form-control form-control-sm" value={row.rank} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'rank', e.target.value)} style={{ width: '95px' }} /></td>
//                         <td><input type="date" className="form-control form-control-sm" value={row.from} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'from', e.target.value)} /></td>
//                         <td><input type="date" className="form-control form-control-sm" value={row.to} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'to', e.target.value)} /></td>
//                         <td><input type="number" className="form-control form-control-sm" value={row.months} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'months', e.target.value)} style={{ width: '55px' }} /></td>
//                         <td><input type="number" className="form-control form-control-sm" value={row.days} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'days', e.target.value)} style={{ width: '55px' }} /></td>
//                         <td className="text-center"><button type="button" disabled={seaService.length === 1} onClick={() => handleRemoveRow(setSeaService, seaService, row.id)} className="btn btn-link text-danger p-0"><i className="bi bi-trash-fill fs-5"></i></button></td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               <button type="button" onClick={() => handleAddRow(setSeaService, seaService)} className="btn btn-sm btn-outline-secondary mt-2 fw-semibold" style={{ fontSize: '12px' }}>+ Append Additional Voyage Entry</button>
//             </div>

//             {/* CARD 6: MANDATORY ATTACHMENTS EVIDENCE */}
//             <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
//               <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>6. Mandatory Statutory Document Clearance Checklists</h5>
//               <div className="row g-3 mb-4">
//                 {[
//                   { label: 'Attested Passport Archive', code: 'passport_doc' },
//                   { label: 'Valid Medical Fitness Certificate', code: 'medical_fit' },
//                   { label: 'Continuous Discharge Book', code: 'discharge_book_scan' },
//                   { label: 'Sea Service Signed Master Testimonials', code: 'testimonials_pack' },
//                   { label: 'STCW Elementary First Aid Certificate', code: 'stcw_efa' },
//                   { label: 'STCW Personal Safety & Social Responsibilities', code: 'stcw_pssr' },
//                   { label: 'STCW Fire Prevention & Fire Fighting', code: 'stcw_fpff' },
//                   { label: 'STCW Personal Survival Techniques', code: 'stcw_pst' }
//                 ].map((item, idx) => (
//                   <div className="col-md-6" key={idx}>
//                     <div className="p-3 border rounded-3 bg-light bg-opacity-50 d-flex justify-content-between align-items-center">
//                       <div>
//                         <span className="d-block small fw-bold text-dark">{item.label}</span>
//                         <span className="text-muted" style={{ fontSize: '11px' }}>Standard PDF/JPG file required.</span>
//                       </div>
//                       <div>
//                         <input type="file" id={`static-${item.code}`} className="d-none" onChange={(e) => handleMandatoryFileChange(e, item.code)} />
//                         <button type="button" onClick={() => document.getElementById(`static-${item.code}`).click()} className="btn btn-sm btn-light border fw-semibold text-primary px-3">
//                           {staticFilesChecklist[item.code] ? 'Selected ✓' : 'Choose File'}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="pt-3 border-top d-flex justify-content-end">
//                 <button 
//                   type="submit" 
//                   disabled={submittingForm}
//                   className="btn btn-success px-5 py-2.5 fw-bold text-white shadow rounded-3 border-0" 
//                   style={{ backgroundColor: '#16a34a' }}
//                 >
//                   {submittingForm ? 'Uploading Application Files...' : 'Submit Complete Application Package'}
//                 </button>
//               </div>
//             </div>

//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }





import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiUrl } from "./../../../URL";
import SeafarerTopBar from '../../components/SeafarerTopBar';

export default function SeafarerDocuments() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'John Doe' };

  // --- Gatekeeping Access States ---
  const [hasPaid, setHasPaid] = useState(false);
  const [checkingPaymentStatus, setCheckingPaymentStatus] = useState(true);
  const [processingGateway, setProcessingGateway] = useState(false);

  // --- Terms & Conditions Modal Overlay Controls ---
  const [isChecked, setIsChecked] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // --- Form Input & Options Tiers States ---
  const [rankList, setRankList] = useState([]);
  const [selectedCheckoutRank, setSelectedCheckoutRank] = useState('');
  const [paymentRank, setPaymentRank] = useState('');
  const [submittingForm, setSubmittingForm] = useState(false);

  // Core Form Data State Containers
  const [personalDetails, setPersonalDetails] = useState({
    certType: '', gocNumber: '', title: '', surname: '', firstNames: '', dob: '', sex: 'Male', placeOfBirth: '', countryOfBirth: '', nationality: '', smartFunding: 'No', sponsorEmail: ''
  });

  const [addresses, setAddresses] = useState({
    returnLine1: '', returnLine2: '', returnCity: '', returnState: '', returnPostcode: '', returnCountry: '',
    homeLine1: '', homeLine2: '', homeCity: '', homeState: '#f8fafc', homePostcode: '', homeCountry: '', email: '', phone: ''
  });

  const [cocs, setCocs] = useState([
    { id: Date.now(), cocNumber: '', issueDate: '', expiryDate: '', country: '', rawFile: null, fileName: '' }
  ]);

  const [seaService, setSeaService] = useState([
    { id: Date.now(), vesselName: '', imoNumber: '', type: '', gt: '', voyage: '', rank: '', from: '', to: '', months: '', days: '' }
  ]);

 const [staticFilesChecklist, setStaticFilesChecklist] = useState({
    passport_doc: null, medical_fit: null, discharge_book_scan: null, testimonials_pack: null, stcw_efa: null, stcw_pssr: null, stcw_fpff: null, stcw_pst: null, add_course_doc: null, tank_chem_gas: null
  });


  // --- RUN CLEARANCE VERIFICATION AND DICTIONARIES ON MOUNT ---
  useEffect(() => {
    const verifyAccessPipeline = async () => {
      try {
        // 1. Check if this candidate has an approved transaction in the payments table
        const paymentCheck = await fetch(`${apiUrl}/seafarer/check-payment-clearance/${user.id}`);
        const paymentData = await paymentCheck.json();

        if (paymentCheck.ok && paymentData.hasPaid) {
          setHasPaid(true);

          setPaymentRank(paymentData.rank || '');

          setPersonalDetails(prev => ({
            ...prev,
            certType: paymentData.rank || ''
          }));

          // 2. If paid, compile the available qualification ranks list
          const ranksResponse = await fetch(`${apiUrl}/seafarer/get-available-ranks`);
          const ranksData = await ranksResponse.json();
          if (ranksResponse.ok && ranksData.success) {
            setRankList(ranksData.ranks);
          }
        } else {
          setHasPaid(false);
          // Load ranks anyway just for the upfront checkout selection dropdown
          const ranksResponse = await fetch(`${apiUrl}/seafarer/get-available-ranks`);
          const ranksData = await ranksResponse.json();
          if (ranksResponse.ok && ranksData.success) {
            setRankList(ranksData.ranks);
          }
        }
      } catch (err) {
        console.error("System access verification clearance dropped:", err);
      } finally {
        setCheckingPaymentStatus(false);
      }
    };

    if (user.id) {
      verifyAccessPipeline();
    } else {
      setCheckingPaymentStatus(false);
    }
  }, [user.id]);

  
  // Dynamic Row Handlers
  const handleAddRow = (setter, targetArray) => setter([...targetArray, { id: Date.now(), cocNumber: '', issueDate: '', expiryDate: '', country: '', rawFile: null, fileName: '' }]);
  const handleRemoveRow = (setter, targetArray, id) => { if (targetArray.length > 1) setter(targetArray.filter(item => item.id !== id)); };
  const handleFieldChange = (setter, targetArray, id, field, value) => {
    setter(targetArray.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handlePriorCocFileChange = (e, rowId) => {
    const file = e.target.files[0];
    if (!file) return;
    setCocs(cocs.map(item => item.id === rowId ? { ...item, rawFile: file, fileName: file.name } : item));
  };

  const handleMandatoryFileChange = (e, docCode) => {
    const file = e.target.files[0];
    if (!file) return;
    setStaticFilesChecklist(prev => ({ ...prev, [docCode]: file }));
  };

  const handleModalAcceptConfirmation = () => {
    setIsChecked(true);
    setShowTermsModal(false);
  };

  // =========================================================================
  // 💳 PHASE 1 WORKFLOW: UPFRONT STRIPE INITIALIZATION CHECKOUT
  // =========================================================================
  const handleLaunchUpfrontPayment = async (e) => {
    e.preventDefault();
    if (!selectedCheckoutRank) {
      alert("Please select your targeted endorsement capacity rank before clearing fees.");
      return;
    }
    if (!isChecked) {
      alert("You must explicitly review and accept our statutory terms of use first.");
      return;
    }

    try {
      setProcessingGateway(true);
      const response = await fetch(`${apiUrl}/seafarer/initialize-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          rank: selectedCheckoutRank
        })
      });

      const data = await response.json();
      if (response.ok && data.stripeCheckoutUrl) {
        window.location.href = data.stripeCheckoutUrl;
      } else {
        alert(data.error || "Failed generating checkout session secure parameters.");
      }
    } catch (err) {
      console.error(err);
      alert("Network drop dialing initialization gateways.");
    } finally {
      setProcessingGateway(false);
    }
  };

  // =========================================================================
  // 📝 PHASE 2 WORKFLOW: SUBMIT COMPLETED FORM DATA (POST-PAYMENT ACCESSED)
  // =========================================================================
  const handleFinalFormSubmission = async (e) => {
    e.preventDefault();
    try {
      setSubmittingForm(true);

      const carrierBody = new FormData();
      carrierBody.append('userId', user.id);
      carrierBody.append(
        'personalDetails',
        JSON.stringify({
          ...personalDetails,
          paidRank: paymentRank,
          finalRank: personalDetails.certType
        })
      );
      carrierBody.append('addresses', JSON.stringify({
        returnAddress: {
          line1: addresses.returnLine1, line2: addresses.returnLine2, city: addresses.returnCity, state: addresses.returnState, postcode: addresses.returnPostcode, country: addresses.returnCountry
        },
        homeAddress: {
          line1: addresses.homeLine1, line2: addresses.homeLine2, city: addresses.homeCity, state: addresses.homeState, postcode: addresses.homePostcode, country: addresses.homeCountry
        }
      }));
      carrierBody.append('seaService', JSON.stringify(seaService));

      Object.keys(staticFilesChecklist).forEach(key => {
        if (staticFilesChecklist[key]) {
          carrierBody.append(key, staticFilesChecklist[key]);
        }
      });

      const cocsMetadataCollection = [];
      cocs.forEach(row => {
        if (row.rawFile) {
          carrierBody.append('prior_coc_files', row.rawFile);
          cocsMetadataCollection.push({
            cocNumber: row.cocNumber, issueDate: row.issueDate, expiryDate: row.expiryDate, country: row.country
          });
        }
      });
      carrierBody.append('priorCocsData', JSON.stringify(cocsMetadataCollection));

      const response = await fetch(`${apiUrl}/seafarer/submit-paid-application`, {
        method: 'POST',
        body: carrierBody
      });

      const data = await response.json();
      if (response.ok && data.success) {
        alert("Application documents and logs uploaded successfully!");
        navigate('/seafarer/dashboard');
      } else {
        alert(data.error || "Submission processing fault.");
      }
    } catch (err) {
      console.error(err);
      alert("Network exception uploading data packages.");
    } finally {
      setSubmittingForm(false);
    }
  };

  // --- LOADING PLACEHOLDER TERMINAL SCREEN ---
  if (checkingPaymentStatus) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
        <SeafarerTopBar />
        <div className="d-flex flex-column align-items-center justify-content-center text-center" style={{ height: '75vh' }}>
          <div className="spinner-border text-primary mb-3" role="status"></div>
          <h5 className="fw-bold text-dark">Verifying Clearance Profiles...</h5>
          <p className="text-muted small">Checking secure database layers for paid statutory application receipts.</p>
        </div>
      </div>
    );
  }

  // --- 🔒 VIEW A: RENDER GATEKEEPER CARD IF PAYMENT LACKS CLEARANCE ---
  if (!hasPaid) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
        <SeafarerTopBar />
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '600px', marginTop: '40px' }}>

          <div className="card border-0 shadow p-5 rounded-4 bg-white text-center">
            <div className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 text-primary" style={{ width: '70px', height: '70px' }}>
              <i className="bi bi-shield-lock-fill" style={{ fontSize: '32px' }}></i>
            </div>

            <h3 className="fw-bold text-dark mb-2">Registration Terminal Locked</h3>
            <p className="text-muted small mb-4 px-2">
              To proceed with your MSF dynamic endorsement profile submission, you must clear the processing fee upfront via Stripe secure gateways.
            </p>

            <form onSubmit={handleLaunchUpfrontPayment} className="text-start">
              <div className="mb-4">
                <label className="form-label small fw-bold text-muted uppercase">1. Choose Intended Endorsement Tier</label>
                <select
                  className="form-select py-2.5 border-light-subtle bg-light bg-opacity-50 fw-medium text-dark"
                  style={{ fontSize: '14px' }}
                  value={selectedCheckoutRank}
                  onChange={(e) => setSelectedCheckoutRank(e.target.value)}
                  required
                >
                  <option value="" disabled>-- Click to expand tiers list --</option>
                  {rankList.map(rank => (
                    <option key={rank.rank_id} value={rank.rank_text}>{rank.rank_text}</option>
                  ))}
                </select>
              </div>

              <div className="bg-light p-3 rounded-3 mb-4 border text-start">
                <div className="d-flex justify-content-between mb-1.5 small text-muted">
                  <span>Application processing surcharge:</span>
                  <span className="fw-semibold text-dark">$150.00</span>
                </div>
                <div className="d-flex justify-content-between small text-muted">
                  <span>Flag State Registry Assessment:</span>
                  <span className="text-success fw-bold">FREE</span>
                </div>
                <hr className="my-2" />
                <div className="d-flex justify-content-between fw-bold text-dark fs-5">
                  <span>Total Due Upfront:</span>
                  <span className="text-primary">$150.00</span>
                </div>
              </div>

              <div className="border-top pt-3 mb-3 text-center">
                <span onClick={() => setShowTermsModal(true)} className="text-primary fw-bold small" style={{ cursor: 'pointer' }}>
                  Read Solent Maritime Terms & Refund Policies ➔
                </span>
              </div>

              <div className="form-check d-flex align-items-start mb-4 bg-light p-2.5 rounded-3 border">
                <input type="checkbox" id="upfrontTermsCheck" className="form-check-input shadow-none mt-1 me-2.5" checked={isChecked} onChange={(e) => setIsChecked(e.target.checked)} style={{ cursor: 'pointer' }} />
                <label htmlFor="upfrontTermsCheck" className="form-check-label text-dark fw-semibold small" style={{ cursor: 'pointer', userSelect: 'none' }}>
                  I agree to all non-refundable processing surcharge parameters.
                </label>
              </div>

              <button
                type="submit"
                disabled={processingGateway || !isChecked}
                className="btn btn-primary w-100 py-2.5 fw-bold text-white rounded-3 border-0"
                style={{ backgroundColor: '#2563eb', opacity: !isChecked ? 0.6 : 1 }}
              >
                {processingGateway ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Launching Stripe Gateway...
                  </>
                ) : (
                  'Proceed to Secure Checkout ($150.00) ➔'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* CONTRACT TERMS MODAL OVERLAY */}
        {showTermsModal && (
          <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
            <div className="card border-0 shadow-lg p-4 bg-white rounded-4 w-100 mx-3 text-start position-relative" style={{ maxWidth: '650px' }}>
              <button type="button" className="btn-close position-absolute top-0 end-0 mt-3 me-3 shadow-none" onClick={() => setShowTermsModal(false)}></button>
              <div className="border-bottom pb-2 mb-3 mt-1 text-center">
                <h5 className="fw-bold text-dark m-0">Statutory Terms & Conditions</h5>
                <span className="text-muted font-monospace small">Solent Maritime Group Ltd • Version 1.0</span>
              </div>
              <div className="border rounded-3 p-3 bg-light mb-4 text-secondary overflow-auto font-monospace" style={{ maxHeight: '240px', fontSize: '12px' }}>
                <p className="fw-bold text-dark border-bottom pb-1">CANCELLATION AND REFUND POLICY</p>
                <p className="fw-bold text-dark border-bottom pb-1">1. INTRODUCTION</p>
                <p>These Terms and Conditions (“Terms”) govern the use of services, websites, digital platforms, consultancy services, training programmes, learning management systems, applications, content, and related services provided by Solent Maritime Ltd (“Holding Company”), Solent Maritime Academy Ltd (“SMA”), and Solent Marine Consultants Ltd (“SMC”). Together referred to as the “Group”, “we”, “our”, or “us”. By accessing, browsing, registering with, or purchasing from our portals, you agree to be bound by these Terms.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">2. COMPANY DETAILS</p>
                <p className="m-0"><strong>Holding Company:</strong> Solent Maritime Ltd. Registered in England & Wales. Company no. 16952079</p>
                <p className="m-0"><strong>SMA:</strong> Solent Maritime Academy Ltd. Registered in England & Wales. Company No. 16876792</p>
                <p className="mb-2"><strong>SMC:</strong> Solent Marine Consultants Ltd. Registered in England & Wales. Company No. 13267075</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">3. DEFINITIONS</p>
                <p>“User” means any entity using our services. “Client” means any company, operator, training participant, or customer purchasing services. “Platform” means any LMS, portal, or digital infrastructure operated by the Group.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">4. ELIGIBILITY</p>
                <p>By registering, you confirm you are at least 18 years of age or possess legal guardian consent, hold the absolute authority to execute contracts, and warrant that all provided configuration information is accurate.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">5. SCOPE OF SERVICES</p>
                <p>SMA provides online maritime training courses, virtual classrooms, and professional certification support. SMC provides marine consultancy, safety audits, inspections, risk assessments, and maritime operational support deliverables.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">6. REGISTRATION AND ACCOUNTS</p>
                <p>Users must maintain account log credentials confidential. We reserve the absolute right to suspend or terminate account blocks immediately where fraudulent document manipulations, falsification, or breaches occur.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">7. COURSE BOOKINGS AND ENROLMENT</p>
                <p>Bookings are strictly subject to slot availability, payment confirmation, and verification of compliance with mandatory international training prerequisites.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">8. FEES, PAYMENTS, AND TAXES</p>
                <p>All fees are stated in GBP unless explicitly altered. Payment must be cleared in full before platform or system clearance options unlock.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">9. CANCELLATION AND REFUND POLICY</p>
                <p><strong>Digital Content:</strong> Where immediate access to online systems is granted, the user acknowledges cancellation rights are lost once delivery commences. **All processing fees are entirely non-refundable** after access or file audit commencement logs launch.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">10. CERTIFICATION AND PROFESSIONAL RECOGNITION</p>
                <p>Completion of a course module confirms participation or completion metrics only. Clients remain independently responsible for verifying regulatory acceptance checks with employers, maritime administrations, or flag states.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">11. USER RESPONSIBILITIES</p>
                <p>Users shall not share login profiles, redistribute copyrighted materials, reverse-engineer software structures, or provide falsified operational qualifications/documents.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">12. INTELLECTUAL PROPERTY RIGHTS</p>
                <p>All training materials, system configurations, logos, deliverables, and LMS tools remain the exclusive property of the Solent Maritime Group or its explicit licensors.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">13. DATA PROTECTION AND PRIVACY</p>
                <p>We process personal biological metrics, credentials, identification docs, and results in compliance with the UK GDPR, Data Protection Act 2018, and standard encryption security policies.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">14. LIABILITY AND WARRANTY LIMITATIONS</p>
                <p>Services are strictly provided on an "as is" parameters basis. The Group assumes no operational command responsibility over client vessels. Maximum aggregate liability under any circumstances shall not surpass the precise specific balance amounts paid by the client.</p>

                <p className="fw-bold text-dark border-bottom pb-1 mt-3">15. GOVERNING LAW AND JURISDICTION</p>
                <p>These Terms shall be exclusively governed, monitored, and construed in accordance with the laws of England and Wales. The courts of England and Wales hold absolute exclusive judicial jurisdiction.</p>
              </div>
              <div className="d-flex gap-2 justify-content-end border-top pt-3">
                <button type="button" onClick={() => setShowTermsModal(false)} className="btn btn-sm btn-light border px-4 py-2 rounded-3 text-muted fw-semibold">Close</button>
                <button type="button" onClick={handleModalAcceptConfirmation} className="btn btn-sm btn-primary px-4 py-2 rounded-3 text-white border-0" style={{ backgroundColor: '#2563eb' }}>✓ Accept Policies</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- 🔓 VIEW B: UNLOCKED STANDARD FORM (RENDERS ONLY IF PAID) ---
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      <SeafarerTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1250px' }}>

          <div className="alert bg-success bg-opacity-10 border-success border-opacity-25 text-success p-3 rounded-4 mb-4 d-flex align-items-center justify-content-between text-start">
            <div className="d-flex align-items-center">
              <i className="bi bi-patch-check-fill fs-4 me-3"></i>
              <div>
                <strong className="d-block">Payment Clearance Verified!</strong>
                <span className="small text-success-emphasis">Upfront endorsement processing allocation cleared. You can now compile and deploy your physical document packages.</span>
              </div>
            </div>
            <span className="badge bg-success text-white px-3 py-1.5 rounded-pill font-monospace small">UNLOCKED</span>
          </div>

          <form onSubmit={handleFinalFormSubmission}>

            {/* CARD 1: APPLIED ENDORSEMENT TIER INFO (READ-ONLY AS PRE-SELECTED) */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <h5 className="fw-bold mb-2 text-dark uppercase" style={{ fontSize: '14px', color: '#64748b' }}>1. Targeted Endorsement Tier Context</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    Endorsement Capacity Rank
                  </label>

                  <select
                    className="form-select py-2.5"
                    value={personalDetails.certType}
                    onChange={(e) =>
                      setPersonalDetails({
                        ...personalDetails,
                        certType: e.target.value
                      })
                    }
                    required
                  >
                    <option value="">Select Rank</option>

                    {rankList.map((rank) => (
                      <option
                        key={rank.rank_id}
                        value={rank.rank_text}
                      >
                        {rank.rank_text}
                      </option>
                    ))}
                  </select>

                  <small className="text-muted">
                    Paid Rank: <strong>{paymentRank}</strong>
                  </small>

                  {paymentRank &&
                    paymentRank !== personalDetails.certType && (
                      <div className="alert alert-warning mt-2 py-2 mb-0">
                        You selected <strong>{paymentRank}</strong> during payment,
                        but are submitting for <strong>{personalDetails.certType}</strong>.
                      </div>
                    )}
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">GMDSS First Time / Upgrade Accommodations</label>
                  <input type="text" value={personalDetails.gocNumber} onChange={(e) => setPersonalDetails({ ...personalDetails, gocNumber: e.target.value })} className="form-control py-2.5" placeholder="Provide GOC Number or Course details if applicable" />
                </div>
              </div>
            </div>

            {/* CARD 2: BIOMETRIC DETAILS */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>2. Personal Biometric Identification Details</h5>
              <div className="row g-3">
                <div className="col-md-2"><label className="form-label small fw-bold text-muted">Title</label><input type="text" className="form-control" placeholder="Mr/Capt" value={personalDetails.title} onChange={(e) => setPersonalDetails({ ...personalDetails, title: e.target.value })} /></div>
                <div className="col-md-5"><label className="form-label small fw-bold text-muted">Surname / Family Name</label><input type="text" className="form-control" value={personalDetails.surname} onChange={(e) => setPersonalDetails({ ...personalDetails, surname: e.target.value })} required /></div>
                <div className="col-md-5"><label className="form-label small fw-bold text-muted">First Name(s) in Full</label><input type="text" className="form-control" value={personalDetails.firstNames} onChange={(e) => setPersonalDetails({ ...personalDetails, firstNames: e.target.value })} required /></div>
                <div className="col-md-3"><label className="form-label small fw-bold text-muted">Date of Birth</label><input type="date" className="form-control" value={personalDetails.dob} onChange={(e) => setPersonalDetails({ ...personalDetails, dob: e.target.value })} required /></div>
                <div className="col-md-3"><label className="form-label small fw-bold text-muted">Sex</label><select className="form-select" value={personalDetails.sex} onChange={(e) => setPersonalDetails({ ...personalDetails, sex: e.target.value })}><option value="Male">Male</option><option value="Female">Female</option></select></div>
                <div className="col-md-3"><label className="form-label small fw-bold text-muted">Place of Birth</label><input type="text" className="form-control" value={personalDetails.placeOfBirth} onChange={(e) => setPersonalDetails({ ...personalDetails, placeOfBirth: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label small fw-bold text-muted">Nationality</label><input type="text" className="form-control" value={personalDetails.nationality} onChange={(e) => setPersonalDetails({ ...personalDetails, nationality: e.target.value })} /></div>
              </div>
            </div>

            {/* CARD 3: ADDRESSES */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <div className="row g-4">
                <div className="col-md-6 border-end border-light">
                  <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>3. Return Delivery Address</h5>
                  <div className="row g-2">
                    <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 1" value={addresses.returnLine1} onChange={(e) => setAddresses({ ...addresses, returnLine1: e.target.value })} required /></div>
                    <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 2 (Optional)" value={addresses.returnLine2} onChange={(e) => setAddresses({ ...addresses, returnLine2: e.target.value })} /></div>
                    <div className="col-md-6"><input type="text" className="form-control" placeholder="Town/City" value={addresses.returnCity} onChange={(e) => setAddresses({ ...addresses, returnCity: e.target.value })} required /></div>
                    <div className="col-md-6"><input type="text" className="form-control" placeholder="Postcode/ZIP" value={addresses.returnPostcode} onChange={(e) => setAddresses({ ...addresses, returnPostcode: e.target.value })} required /></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>4. Home Address & Communication Details</h5>
                  <div className="row g-2">
                    <div className="col-12"><input type="text" className="form-control mb-2" placeholder="Address Line 1" value={addresses.homeLine1} onChange={(e) => setAddresses({ ...addresses, homeLine1: e.target.value })} required /></div>
                    <div className="col-md-6"><input type="email" className="form-control" placeholder="Contact Email" value={addresses.email} onChange={(e) => setAddresses({ ...addresses, email: e.target.value })} required /></div>
                    <div className="col-md-6"><input type="text" className="form-control" placeholder="Telephone Number" value={addresses.phone} onChange={(e) => setAddresses({ ...addresses, phone: e.target.value })} required /></div>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 4: PRIOR COCS */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>5. Prior Competency Endorsements/Courses Held</h5>
              {cocs.map((coc) => (
                <div className="row g-3 align-items-end mb-3 border-bottom pb-3" key={coc.id}>
                  <div className="col-md-3"><label className="form-label small fw-bold text-muted">CoC Number</label><input type="text" className="form-control" value={coc.cocNumber} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'cocNumber', e.target.value)} /></div>
                  <div className="col-md-3"><label className="form-label small fw-bold text-muted">Expiry Date</label><input type="date" className="form-control" value={coc.expiryDate} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'expiryDate', e.target.value)} /></div>
                  <div className="col-md-2"><label className="form-label small fw-bold text-muted">Country of Issue</label><input type="text" className="form-control" value={coc.country} onChange={(e) => handleFieldChange(setCocs, cocs, coc.id, 'country', e.target.value)} /></div>
                  <div className="col-md-3">
                    <input type="file" id={`coc-${coc.id}`} className="d-none" onChange={(e) => handlePriorCocFileChange(e, coc.id)} />
                    <div onClick={() => document.getElementById(`coc-${coc.id}`).click()} className="form-control text-muted text-center border-dashed p-2" style={{ borderStyle: 'dashed', cursor: 'pointer' }}>
                      <i className="bi bi-cloud-arrow-up text-primary me-2"></i>{coc.fileName ? coc.fileName : 'Choose Scan File'}
                    </div>
                  </div>
                  <div className="col-md-1"><button type="button" disabled={cocs.length === 1} onClick={() => handleRemoveRow(setCocs, cocs, coc.id)} className="btn btn-outline-danger btn-sm"><i className="bi bi-trash"></i></button></div>
                </div>
              ))}
              <div onClick={() => handleAddRow(setCocs, cocs)} className="text-primary fw-semibold small mt-2" style={{ cursor: 'pointer' }}><i className="bi bi-plus-circle me-1"></i> Add Another Prior CoC Record</div>
            </div>

            {/* CARD 5: SEA SERVICE HISTORY LEDGER */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <h5 className="fw-bold mb-1 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>6. Official Sea Service Verification Records Ledger</h5>
              <div className="table-responsive mt-3">
                <table className="table table-bordered text-nowrap align-middle small">
                  <thead className="table-light text-uppercase text-muted" style={{ fontSize: '10px' }}>
                    <tr><th>Vessel Name</th><th>IMO Number</th><th>Type</th><th>GT</th><th>Voyage</th><th>Capacity / Rank</th><th>From Date</th><th>To Date</th><th>Months</th><th>Days</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {seaService.map((row) => (
                      <tr key={row.id}>
                        <td><input type="text" className="form-control form-control-sm" value={row.vesselName} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'vesselName', e.target.value)} style={{ width: '110px' }} /></td>
                        <td><input type="text" className="form-control form-control-sm" value={row.imoNumber} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'imoNumber', e.target.value)} style={{ width: '90px' }} /></td>
                        <td><input type="text" className="form-control form-control-sm" value={row.type} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'type', e.target.value)} style={{ width: '100px' }} /></td>
                        <td><input type="number" className="form-control form-control-sm" value={row.gt} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'gt', e.target.value)} style={{ width: '70px' }} /></td>
                        <td><input type="text" className="form-control form-control-sm" value={row.voyage} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'voyage', e.target.value)} style={{ width: '65px' }} /></td>
                        <td><input type="text" className="form-control form-control-sm" value={row.rank} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'rank', e.target.value)} style={{ width: '95px' }} /></td>
                        <td><input type="date" className="form-control form-control-sm" value={row.from} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'from', e.target.value)} /></td>
                        <td><input type="date" className="form-control form-control-sm" value={row.to} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'to', e.target.value)} /></td>
                        <td><input type="number" className="form-control form-control-sm" value={row.months} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'months', e.target.value)} style={{ width: '55px' }} /></td>
                        <td><input type="number" className="form-control form-control-sm" value={row.days} onChange={(e) => handleFieldChange(setSeaService, seaService, row.id, 'days', e.target.value)} style={{ width: '55px' }} /></td>
                        <td className="text-center"><button type="button" disabled={seaService.length === 1} onClick={() => handleRemoveRow(setSeaService, seaService, row.id)} className="btn btn-link text-danger p-0"><i className="bi bi-trash-fill fs-5"></i></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="button" onClick={() => handleAddRow(setSeaService, seaService)} className="btn btn-sm btn-outline-secondary mt-2 fw-semibold" style={{ fontSize: '12px' }}>+ Append Additional Voyage Entry</button>
            </div>

            {/* CARD 6: MANDATORY ATTACHMENTS EVIDENCE */}
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-4 text-start">
              <h5 className="fw-bold mb-3 text-dark text-uppercase tracking-wider" style={{ fontSize: '13px', color: '#64748b' }}>6. Mandatory Document Checklists</h5>
              <div className="row g-3 mb-4">
                {[
                  { label: 'Attested Passport Archive', code: 'passport_doc' },
                  { label: 'Valid Medical Fitness Certificate', code: 'medical_fit' },
                  { label: 'Continuous Discharge Book', code: 'discharge_book_scan' },
                  { label: 'Sea Service Signed Master Testimonials', code: 'testimonials_pack' },
                  { label: 'STCW Elementary First Aid Certificate', code: 'stcw_efa' },
                  { label: 'STCW Personal Safety & Social Responsibilities', code: 'stcw_pssr' },
                  { label: 'STCW Fire Prevention & Fire Fighting', code: 'stcw_fpff' },
                  { label: 'STCW Personal Survival Techniques', code: 'stcw_pst' },
                  { label: 'Additional Course Documents (e.g. GMDSS)', code: 'add_course_doc' },
                  { label: 'Documents for Tanker/Chemical/Gas Endorsement', code: 'tank_chem_gas' }
                ].map((item, idx) => (
                  <div className="col-md-6" key={idx}>
                    <div className="p-3 border rounded-3 bg-light bg-opacity-50 d-flex justify-content-between align-items-center">
                      <div>
                        <span className="d-block small fw-bold text-dark">{item.label}</span>
                        <span className="text-muted" style={{ fontSize: '11px' }}>Standard PDF/JPG file required.</span>
                      </div>
                      <div>
                        <input type="file" id={`static-${item.code}`} className="d-none" onChange={(e) => handleMandatoryFileChange(e, item.code)} />
                        <button type="button" onClick={() => document.getElementById(`static-${item.code}`).click()} className="btn btn-sm btn-light border fw-semibold text-primary px-3">
                          {staticFilesChecklist[item.code] ? 'Selected ✓' : 'Choose File'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-top d-flex justify-content-end">
                <button
                  type="submit"
                  disabled={submittingForm}
                  className="btn btn-success px-5 py-2.5 fw-bold text-white shadow rounded-3 border-0"
                  style={{ backgroundColor: '#16a34a' }}
                >
                  {submittingForm ? 'Uploading Application Files...' : 'Submit Complete Application Package'}
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}