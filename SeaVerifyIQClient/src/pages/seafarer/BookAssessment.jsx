// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { apiUrl } from '../../../URL.js';
// import SideBar from '../../components/SeafarerSideBar.jsx';
// import SeafarerTopBar from '../../components/SeafarerTopBar.jsx';

// export default function BookAssessment() {
//   const navigate = useNavigate();
//   const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'John Doe' };

//   // DYNAMIC MONTH MATRIX: Set to current system month to naturally support future dates
//   const today = new Date();
//   const targetYear = today.getFullYear();
//   const targetMonth = today.getMonth(); // Automatically sets to current month (e.g., May)
  
//   // Format header string dynamically (e.g., "May 2026")
//   const currentMonthLabel = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

//   // State definitions
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [selectedSlot, setSelectedSlot] = useState('');
//   const [bookingLoading, setBookingLoading] = useState(false);
//   const [daysInMonth, setDaysInMonth] = useState([]);

//   const availableSlots = [
//     { time: '09:00 AM', status: 'available' },
//     { time: '10:00 AM', status: 'available' },
//     { time: '11:00 AM', status: 'available' },
//     { time: '01:00 PM', status: 'available' },
//     { time: '02:00 PM', status: 'available' },
//     { time: '03:00 PM', status: 'full' }
//   ];

//   useEffect(() => {
//     const totalDays = new Date(targetYear, targetMonth + 1, 0).getDate();
//     const computedDaysArray = [];

//     for (let d = 1; d <= totalDays; d++) {
//       const evaluatingDate = new Date(targetYear, targetMonth, d);
//       const label = evaluatingDate.toLocaleDateString('en-US', { weekday: 'short' });

//       // Compare purely by calendar date boundaries (stripping hours/minutes)
//       const isPast = new Date(evaluatingDate.getFullYear(), evaluatingDate.getMonth(), evaluatingDate.getDate()) < 
//                      new Date(today.getFullYear(), today.getMonth(), today.getDate());

//       computedDaysArray.push({
//         day: d,
//         label: label,
//         disabled: isPast // Disables days before today, ALLOWS today and all future days
//       });
//     }

//     setDaysInMonth(computedDaysArray);

//     // Auto-select today or the first available future day on load
//     const firstValidDay = computedDaysArray.find(item => !item.disabled);
//     if (firstValidDay) {
//       setSelectedDate(firstValidDay.day);
//       setSelectedSlot('10:00 AM');
//     }
//   }, []);

//   const handleConfirmBooking = async () => {
//     if (!user.id || !selectedDate || !selectedSlot) {
//       alert("Please ensure a valid date and slot are selected.");
//       return;
//     }
    
//     setBookingLoading(true);
//     const bookingPayload = {
//       userId: user.id,
//       // Months are 0-indexed in JS, so we add 1 for standard database yyyy-mm-dd format
//       appointmentDate: `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`,
//       appointmentTime: selectedSlot
//     };

//     try {
//       const response = await fetch(`${apiUrl}/seafarer/book-slot`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(bookingPayload)
//       });
//       const data = await response.json();

//       if (response.ok && data.success) {
//         alert('Oral Examination slot reserved! Awaiting admin assignment of your examiner.');
//         navigate('/seafarer/dashboard'); 
//       } else {
//         alert(data.error || 'Booking slot selection rejected.');
//       }
//     } catch (error) {
//       console.error(error);
//       alert('Network synchronization failed.');
//     } finally {
//       setBookingLoading(false);
//     }
//   };

//   const avatarInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2) : 'JD';

//   return (
//     // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
//     <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
//       {/* <SideBar/> */}

//       <SeafarerTopBar />

//       <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        
//         {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
//           <div className="container-fluid justify-content-end">
//             <div className="d-flex align-items-center">
//               <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '14px' }}>
//                 {avatarInitials}
//               </div>
//               <span className="fw-semibold text-dark">{user.full_name}</span>
//             </div>
//           </div>
//         </nav> */}

//         <div className="p-4 mx-auto w-100" style={{ maxWidth: '1200px' }}>
          
//           <div className="mb-4">
//             <h2 className="fw-bold text-dark m-0">Book Assessment</h2>
//             <p className="text-muted small">Schedule your online oral examination</p>
//           </div>

//           <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            
//             <h5 className="fw-bold mb-4 text-dark" style={{ fontSize: '16px' }}>Select Date — {currentMonthLabel}</h5>
            
//             <div className="mb-5">
//               <div className="d-grid text-center text-muted fw-semibold small mb-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)', maxWidth: '500px' }}>
//                 <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
//               </div>

//               <div className="d-grid text-center align-items-center gap-y-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)', maxWidth: '500px', rowGap: '12px' }}>
//                 {daysInMonth.map((item, idx) => {
//                   const isSelected = selectedDate === item.day;
//                   return (
//                     <div key={idx} className="d-flex justify-content-center">
//                       <button
//                         type="button"
//                         disabled={item.disabled}
//                         onClick={() => setSelectedDate(item.day)}
//                         className={`btn rounded-3 border-0 d-flex align-items-center justify-content-center p-0 ${
//                           item.disabled ? 'text-black-50 opacity-25 bg-transparent' : 
//                           isSelected ? 'btn-primary fw-bold text-white shadow-sm' : 'btn-light text-dark bg-transparent'
//                         }`}
//                         style={{ 
//                           width: '36px', 
//                           height: '36px', 
//                           fontSize: '14px',
//                           backgroundColor: isSelected ? '#2563eb' : 'transparent',
//                           cursor: item.disabled ? 'not-allowed' : 'pointer'
//                         }}
//                       >
//                         {item.day}
//                       </button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>

//             <h5 className="fw-bold mb-3 text-dark" style={{ fontSize: '16px' }}>Available Time Slots</h5>
//             <div className="row row-cols-2 row-cols-sm-3 row-cols-md-6 g-2 mb-5">
//               {availableSlots.map((slot, idx) => {
//                 const isSelected = selectedSlot === slot.time;
//                 const isFull = slot.status === 'full';
//                 return (
//                   <div className="col" key={idx}>
//                     <button
//                       type="button"
//                       disabled={isFull || !selectedDate}
//                       onClick={() => setSelectedSlot(slot.time)}
//                       className={`btn w-100 py-2.5 rounded-3 fw-medium text-center small border ${
//                         isFull ? 'bg-light text-black-50 border-light border-opacity-50' :
//                         isSelected ? 'btn-primary border-primary text-primary fw-bold bg-primary bg-opacity-10' : 'bg-white text-dark border-light-subtle'
//                       }`}
//                       style={{ 
//                         fontSize: '13px',
//                         borderColor: isSelected ? '#2563eb' : '',
//                         color: isSelected ? '#2563eb' : '',
//                         borderWidth: isSelected ? '1.5px' : '1px'
//                       }}
//                     >
//                       {slot.time} {isSelected && '✓'}
//                       {isFull && <div className="text-muted" style={{ fontSize: '10px' }}>Full</div>}
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* SUMMARY SELECTION FOOTER METRIC PANE — Mode Option Successfully Dropped */}
//             <div className="p-3 mb-4 rounded-3 row g-3 text-start align-items-center" style={{ backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
//               <div className="col-sm-6 col-md-4">
//                 <small className="text-muted d-block text-uppercase fw-bold tracking-wider" style={{ fontSize: '11px' }}>Selected Date</small>
//                 <span className="fw-bold text-dark small">
//                   {selectedDate ? `${today.toLocaleString('en-US', { month: 'long' })} ${selectedDate}, ${targetYear}` : 'No date selected'}
//                 </span>
//               </div>
//               <div className="col-sm-6 col-md-4">
//                 <small className="text-muted d-block text-uppercase fw-bold tracking-wider" style={{ fontSize: '11px' }}>Selected Time Slot</small>
//                 <span className="fw-bold text-dark small">{selectedSlot ? `${selectedSlot} IST` : 'No slot selected'}</span>
//               </div>
//             </div>

//             <button
//               type="button"
//               disabled={bookingLoading || !selectedDate || !selectedSlot}
//               onClick={handleConfirmBooking}
//               className="btn btn-primary w-100 py-2.5 fw-semibold rounded-3 text-white shadow-none border-0 mt-2"
//               style={{ backgroundColor: '#2563eb', fontSize: '14px' }}
//             >
//               {bookingLoading ? 'Processing Reservation...' : 'Confirm Booking →'}
//             </button>

//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }








import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../../URL.js';
import SideBar from '../../components/SeafarerSideBar.jsx';
import SeafarerTopBar from '../../components/SeafarerTopBar.jsx';

export default function BookAssessment() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { id: null, full_name: 'John Doe' };

  // DYNAMIC MONTH MATRIX: Set to current system month to naturally support future dates
  const today = new Date();
  const targetYear = today.getFullYear();
  const targetMonth = today.getMonth(); // Automatically sets to current month (e.g., May)

  // Format header string dynamically (e.g., "May 2026")
  const currentMonthLabel = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // State definitions
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [daysInMonth, setDaysInMonth] = useState([]);

  // const availableSlots = [
  //   { time: '09:00 AM', status: 'available' },
  //   { time: '10:00 AM', status: 'available' },
  //   { time: '11:00 AM', status: 'available' },
  //   { time: '01:00 PM', status: 'available' },
  //   { time: '02:00 PM', status: 'available' },
  //   { time: '03:00 PM', status: 'full' }
  // ];
  const availableSlots = [
    { time: '01:00 PM', status: 'available' },
    { time: '02:00 PM', status: 'available' },
    { time: '03:00 PM', status: 'available' },
    { time: '04:00 PM', status: 'available' },
    { time: '05:00 PM', status: 'available' }
  ];

  useEffect(() => {
    const totalDays = new Date(targetYear, targetMonth + 1, 0).getDate();
    const computedDaysArray = [];

    for (let d = 1; d <= totalDays; d++) {
      const evaluatingDate = new Date(targetYear, targetMonth, d);
      const label = evaluatingDate.toLocaleDateString('en-US', { weekday: 'short' });

      // Compare purely by calendar date boundaries (stripping hours/minutes)
      const isPast = new Date(evaluatingDate.getFullYear(), evaluatingDate.getMonth(), evaluatingDate.getDate()) <
        new Date(today.getFullYear(), today.getMonth(), today.getDate());

      computedDaysArray.push({
        day: d,
        label: label,
        disabled: isPast // Disables days before today, ALLOWS today and all future days
      });
    }

    setDaysInMonth(computedDaysArray);

    // Auto-select today or the first available future day on load
    const firstValidDay = computedDaysArray.find(item => !item.disabled);
    if (firstValidDay) {
      setSelectedDate(firstValidDay.day);
      setSelectedSlot('01:00 PM');
    }
  }, []);

  const handleConfirmBooking = async () => {
    if (!user.id || !selectedDate || !selectedSlot) {
      alert("Please ensure a valid date and slot are selected.");
      return;
    }

    setBookingLoading(true);
    // const bookingPayload = {
    //   userId: user.id,
    //   appointmentDate: `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`,
    //   appointmentTime: selectedSlot
    // };
    const bookingPayload = {
      userId: user.id,
      appointmentDate: `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`,
      appointmentTime: selectedSlot,
      timezone: 'Europe/London'
    };

    try {
      const response = await fetch(`${apiUrl}/seafarer/book-slot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert('Oral Examination slot reserved! Awaiting admin assignment of your examiner.');
        navigate('/seafarer/dashboard');
      } else {
        alert(data.error || 'Booking slot selection rejected.');
      }
    } catch (error) {
      console.error(error);
      alert('Network synchronization failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  const avatarInitials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'JD';

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* <SideBar/> */}

      <SeafarerTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>

        {/* <nav className="navbar navbar-expand bg-white px-4 py-3 border-bottom border-light shadow-sm" style={{ flexShrink: 0 }}>
          <div className="container-fluid justify-content-end">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold" style={{ width: '38px', height: '38px', fontSize: '14px' }}>
                {avatarInitials}
              </div>
              <span className="fw-semibold text-dark">{user.full_name}</span>
            </div>
          </div>
        </nav> */}

        <div className="p-4 mx-auto w-100" style={{ maxWidth: '1200px' }}>

          <div className="mb-4">
            <h2 className="fw-bold text-dark m-0">Book Assessment</h2>
            <p className="text-muted small">Schedule your online oral examination</p>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">

            <h5 className="fw-bold mb-4 text-dark" style={{ fontSize: '16px' }}>Select Date — {currentMonthLabel}</h5>

            <div className="mb-5">
              <div className="d-grid text-center text-muted fw-semibold small mb-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)', maxWidth: '500px' }}>
                <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
              </div>

              <div className="d-grid text-center align-items-center gap-y-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)', maxWidth: '500px', rowGap: '12px' }}>
                {daysInMonth.map((item, idx) => {
                  const isSelected = selectedDate === item.day;
                  return (
                    <div key={idx} className="d-flex justify-content-center">
                      <button
                        type="button"
                        disabled={item.disabled}
                        onClick={() => setSelectedDate(item.day)}
                        className={`btn rounded-3 border-0 d-flex align-items-center justify-content-center p-0 ${item.disabled ? 'text-black-50 opacity-25 bg-transparent' :
                            isSelected ? 'btn-primary fw-bold text-white shadow-sm' : 'btn-light text-dark bg-transparent'
                          }`}
                        style={{
                          width: '36px',
                          height: '36px',
                          fontSize: '14px',
                          backgroundColor: isSelected ? '#2563eb' : 'transparent',
                          cursor: item.disabled ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {item.day}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <h5 className="fw-bold mb-3 text-dark" style={{ fontSize: '16px' }}>Available Time Slots</h5>
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-6 g-2 mb-5">
              {availableSlots.map((slot, idx) => {
                const isSelected = selectedSlot === slot.time;
                const isFull = slot.status === 'full';
                return (
                  <div className="col" key={idx}>
                    <button
                      type="button"
                      disabled={isFull || !selectedDate}
                      onClick={() => setSelectedSlot(slot.time)}
                      className={`btn w-100 py-2.5 rounded-3 fw-medium text-center small border ${isFull ? 'bg-light text-black-50 border-light border-opacity-50' :
                          isSelected ? 'btn-primary border-primary text-primary fw-bold bg-primary bg-opacity-10' : 'bg-white text-dark border-light-subtle'
                        }`}
                      style={{
                        fontSize: '13px',
                        borderColor: isSelected ? '#2563eb' : '',
                        color: isSelected ? '#2563eb' : '',
                        borderWidth: isSelected ? '1.5px' : '1px'
                      }}
                    >
                      {slot.time} {isSelected && '✓'}
                      {isFull && <div className="text-muted" style={{ fontSize: '10px' }}>Full</div>}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* SUMMARY SELECTION FOOTER METRIC PANE — Mode Option Successfully Dropped */}
            <div className="p-3 mb-4 rounded-3 row g-3 text-start align-items-center" style={{ backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
              <div className="col-sm-6 col-md-4">
                <small className="text-muted d-block text-uppercase fw-bold tracking-wider" style={{ fontSize: '11px' }}>Selected Date</small>
                <span className="fw-bold text-dark small">
                  {selectedDate ? `${today.toLocaleString('en-US', { month: 'long' })} ${selectedDate}, ${targetYear}` : 'No date selected'}
                </span>
              </div>
              <div className="col-sm-6 col-md-4">
                <small className="text-muted d-block text-uppercase fw-bold tracking-wider" style={{ fontSize: '11px' }}>Selected Time Slot</small>
                <span className="fw-bold text-dark small">{selectedSlot ? `${selectedSlot}(UK Time)` : 'No slot selected'}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={bookingLoading || !selectedDate || !selectedSlot}
              onClick={handleConfirmBooking}
              className="btn btn-primary w-100 py-2.5 fw-semibold rounded-3 text-white shadow-none border-0 mt-2"
              style={{ backgroundColor: '#2563eb', fontSize: '14px' }}
            >
              {bookingLoading ? 'Processing Reservation...' : 'Confirm Booking →'}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}