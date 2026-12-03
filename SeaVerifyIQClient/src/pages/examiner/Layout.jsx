// SideBar and Layout for Examiner Panel

// import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
// import { useState, useEffect } from "react";

// export default function ExaminerLayout() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 992);
//     };

//     window.addEventListener("resize", handleResize);

//     return () => {
//       window.removeEventListener("resize", handleResize);
//     };
//   }, []);

//   const user =
//     JSON.parse(localStorage.getItem("user")) || {
//       full_name: "Examiner",
//     };

//   const menuItems = [
//     {
//       name: "Dashboard",
//       path: "/examiner/dashboard",
//       icon: "bi bi-grid-1x2-fill",
//     },
//     {
//       name: "Candidates",
//       path: "/examiner/candidates",
//       icon: "bi bi-people-fill",
//     },
//     {
//       name: "Live Exam",
//       path: "/examiner/liveexam",
//       icon: "bi bi-camera-video-fill",
//     },
   
//   ];

//   const isActivePath = (path) => {
//     return location.pathname === path;
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/login");
//   };

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         backgroundColor: "#f4f7fb",
//         overflowX: "hidden",
//       }}
//     >
//       {/* MOBILE OVERLAY */}
//       {isMobile && sidebarOpen && (
//         <div
//           onClick={() => setSidebarOpen(false)}
//           style={{
//             position: "fixed",
//             width: "100%",
//             height: "100%",
//             backgroundColor: "rgba(0,0,0,0.45)",
//             zIndex: 998,
//             top: 0,
//             left: 0,
//           }}
//         />
//       )}

//       <div className="d-flex">
//         {/* SIDEBAR */}
//         <div
//           className="text-white d-flex flex-column justify-content-between"
//           style={{
//             width: "260px",
//             backgroundColor: "#0f172a",
//             flexShrink: 0,
//             minHeight: "100vh",

//             position: isMobile ? "fixed" : "sticky",
//             top: 0,

//             left: isMobile
//               ? sidebarOpen
//                 ? "0"
//                 : "-260px"
//               : "0",

//             zIndex: 999,
//             transition: "0.3s ease",
//             overflowY: "auto",
//           }}
//         >
//           <div>
//             {/* LOGO */}
//             <div className="d-flex align-items-center p-4 border-bottom border-secondary border-opacity-25">
//               <div
//                 className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
//                 style={{
//                   width: "38px",
//                   height: "38px",
//                 }}
//               >
//                 <i className="bi bi-shield-check text-white fs-5"></i>
//               </div>

//               <h5 className="fw-bold m-0">
//                 SeaVerifyIQ
//               </h5>
//             </div>

//             {/* MENU */}
//             <div className="p-3">
//               <small
//                 className="text-uppercase fw-bold d-block mb-2 px-2"
//                 style={{
//                   fontSize: "11px",
//                   letterSpacing: "1px",
//                 }}
//               >
//                 Examiner Panel
//               </small>

//               <ul className="nav nav-pills flex-column">
//                 {menuItems.map((item, index) => (
//                   <li className="nav-item" key={index}>
//                     <Link
//                       to={item.path}
//                       onClick={() => {
//                         if (isMobile) {
//                           setSidebarOpen(false);
//                         }
//                       }}
//                       className={`nav-link text-white py-2 px-3 mb-1 d-flex align-items-center rounded-3 ${
//                         isActivePath(item.path)
//                           ? "active-tab fw-bold"
//                           : "opacity-75 hover-bg"
//                       }`}
//                     >
//                       <i className={`${item.icon} me-3`}></i>
//                       {item.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </div>

//           {/* LOGOUT */}
//           <div className="p-3 border-top border-secondary border-opacity-25">
//             <button
//               onClick={handleLogout}
//               className="btn btn-sm btn-outline-danger w-100 py-2 rounded-2"
//             >
//               <i className="bi bi-box-arrow-right me-2"></i>
//               Log Out
//             </button>
//           </div>
//         </div>

//         {/* RIGHT SIDE */}
//         <div
//           className="flex-grow-1"
//           style={{
//             width: "100%",
//             minWidth: 0,
//           }}
//         >
//           {/* TOPBAR */}
//           <div
//             className="d-flex justify-content-between align-items-center px-3 px-md-4"
//             style={{
//               minHeight: "70px",
//               backgroundColor: "#ffffff",
//               borderBottom: "1px solid #e2e8f0",
//               position: "sticky",
//               top: 0,
//               zIndex: 100,
//             }}
//           >
//             {/* LEFT */}
//             <div className="d-flex align-items-center">
//               {/* MOBILE MENU */}
//               {isMobile && (
//                 <button
//                   onClick={() => setSidebarOpen(true)}
//                   className="btn me-3"
//                   style={{
//                     border: "1px solid #dbe2ea",
//                     backgroundColor: "#fff",
//                     fontSize: "18px",
//                     padding: "5px 12px",
//                   }}
//                 >
//                   ☰
//                 </button>
//               )}

//               <div>
//                 <h5
//                   className="m-0 fw-bold"
//                   style={{
//                     color: "#0f172a",
//                     fontSize: "clamp(16px, 2vw, 22px)",
//                   }}
//                 >
//                   Welcome back
//                 </h5>

//                 <p
//                   className="m-0"
//                   style={{
//                     color: "#64748b",
//                     fontSize: "13px",
//                   }}
//                 >
//                   {user.full_name}
//                 </p>
//               </div>
//             </div>

//             {/* PROFILE */}
//             <div
//               className="d-none d-sm-flex align-items-center px-2 py-1"
//               style={{
//                 backgroundColor: "#f1f5f9",
//                 borderRadius: "30px",
//               }}
//             >
//               <div
//                 className="d-flex justify-content-center align-items-center text-white fw-bold"
//                 style={{
//                   width: "34px",
//                   height: "34px",
//                   borderRadius: "50%",
//                   backgroundColor: "#2563eb",
//                   fontSize: "13px",
//                   marginRight: "8px",
//                   flexShrink: 0,
//                 }}
//               >
//                 {user.full_name?.charAt(0)?.toUpperCase() || "E"}
//               </div>

//               <span
//                 style={{
//                   color: "#0f172a",
//                   fontSize: "14px",
//                   fontWeight: "600",
//                   whiteSpace: "nowrap",
//                 }}
//               >
//                 {user.full_name}
//               </span>
//             </div>
//           </div>

//           {/* PAGE CONTENT */}
//           <div
//             className="p-3 p-md-4"
//             style={{
//               width: "100%",
//               overflowX: "hidden",
//             }}
//           >
//             <Outlet />
//           </div>
//         </div>
//       </div>

//       <style>{`
//         .hover-bg:hover {
//           background-color: rgba(255,255,255,0.06);
//           border-radius: 10px;
//           opacity: 1 !important;
//           transition: 0.2s;
//         }

//         .active-tab {
//           background-color: #2563eb !important;
//           color: white !important;
//           opacity: 1 !important;
//         }
//       `}</style>
//     </div>
//   );
// }


import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function ExaminerLayout() {

  const navigate = useNavigate();
  const location = useLocation();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {

    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };

  }, []);

  const user =
    JSON.parse(localStorage.getItem("user")) || {
      full_name: "Examiner",
    };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/examiner/dashboard",
      icon: "bi bi-grid-1x2-fill",
    },
    {
      name: "Candidates",
      path: "/examiner/candidates",
      icon: "bi bi-people-fill",
    },
    {
      name: "Live Exam",
      path: "/examiner/liveexam",
      icon: "bi bi-camera-video-fill",
    },
  ];

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f4f7fb",
        overflowX: "hidden",
      }}
    >

      {/* =========================================
          TOP NAVBAR
      ========================================= */}

      <div
        className="w-100"
        style={{
          backgroundColor: "#0f172a",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >

        <div
          className="d-flex align-items-center justify-content-between px-3 px-lg-4"
          style={{
            minHeight: "72px",
          }}
        >

          {/* LEFT SECTION */}
          <div className="d-flex align-items-center">

            {/* MOBILE MENU BUTTON */}
            {isMobile && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="btn text-white me-3"
                style={{
                  border: "1px solid rgba(255,255,255,0.15)",
                  backgroundColor: "transparent",
                  fontSize: "18px",
                  padding: "4px 12px",
                }}
              >
                ☰
              </button>
            )}

            {/* LOGO */}
            <div className="d-flex align-items-center me-lg-5">

              <div
                className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
                style={{
                  width: "40px",
                  height: "40px",
                  flexShrink: 0,
                }}
              >
                <i className="bi bi-shield-check text-white fs-5"></i>
              </div>

              <h4
                className="fw-bold text-white m-0"
                style={{
                  fontSize: "clamp(18px,2vw,24px)",
                }}
              >
                SeaVerifyIQ
              </h4>

            </div>

            {/* DESKTOP MENU */}
            {!isMobile && (
              <ul className="nav d-flex align-items-center gap-2">

                {menuItems.map((item, index) => (

                  <li key={index} className="nav-item">

                    <Link
                      to={item.path}
                      className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center ${
                        isActivePath(item.path)
                          ? "active-tab fw-bold"
                          : "text-white opacity-75 hover-bg"
                      }`}
                    >
                      <i className={`${item.icon} me-2`}></i>
                      {item.name}
                    </Link>

                  </li>

                ))}

              </ul>
            )}

          </div>

          {/* RIGHT SECTION */}
          <div className="d-flex align-items-center gap-3">

            {/* PROFILE */}
            <div
              className="d-flex align-items-center px-2 py-1"
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                borderRadius: "30px",
              }}
            >

              <div
                className="d-flex justify-content-center align-items-center text-white fw-bold"
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  backgroundColor: "#2563eb",
                  fontSize: "13px",
                  marginRight: "8px",
                  flexShrink: 0,
                }}
              >
                {user.full_name?.charAt(0)?.toUpperCase() || "E"}
              </div>

              <span
                className="text-white fw-semibold"
                style={{
                  fontSize: "14px",
                  whiteSpace: "nowrap",
                }}
              >
                {user.full_name}
              </span>

            </div>

            {/* DESKTOP LOGOUT */}
            {!isMobile && (
              <button
                onClick={handleLogout}
                className="btn btn-outline-danger rounded-3 px-3 py-2"
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  borderColor: "#ef4444",
                  color: "#ef4444",
                }}
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Log Out
              </button>
            )}

          </div>

        </div>

        {/* =========================================
            MOBILE DROPDOWN MENU
        ========================================= */}

        {isMobile && sidebarOpen && (

          <div
            className="px-3 pb-3"
            style={{
              borderTop: "1px solid rgba(255,255,255,0.08)",
            }}
          >

            <ul className="nav flex-column pt-3">

              {menuItems.map((item, index) => (

                <li className="nav-item" key={index}>

                  <Link
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`nav-link px-3 py-2 rounded-3 mb-2 d-flex align-items-center ${
                      isActivePath(item.path)
                        ? "active-tab fw-bold"
                        : "text-white opacity-75 hover-bg"
                    }`}
                  >
                    <i className={`${item.icon} me-2`}></i>
                    {item.name}
                  </Link>

                </li>

              ))}

              {/* MOBILE LOGOUT */}
              <li className="nav-item mt-2">

                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger w-100 rounded-3"
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Log Out
                </button>

              </li>

            </ul>

          </div>

        )}

      </div>

      {/* =========================================
          PAGE CONTENT
      ========================================= */}

      <div
        className="px-3 px-md-4 py-4"
        style={{
          width: "100%",
        }}
      >
        <Outlet />
      </div>

      <style>{`
        .hover-bg:hover {
          background-color: rgba(255,255,255,0.08);
          transition: 0.2s ease;
          opacity: 1 !important;
        }

        .active-tab {
          background-color: #2563eb !important;
          color: white !important;
          opacity: 1 !important;
        }
      `}</style>

    </div>
  );
}