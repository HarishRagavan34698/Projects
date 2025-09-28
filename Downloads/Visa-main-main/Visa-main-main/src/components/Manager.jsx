import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import pdfIcon from "../assets/pdf-icon.svg";
import downloadIcon from "../assets/download.svg";
import refreshSyncIcon from "../assets/refresh_sync_icon.svg";
import "../style/Manager.css";
import { useVisa } from "../context/VisaContext"; // Import useVisa hook
import dayjs from "dayjs"; // Import dayjs for date formatting

const Manager = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { visaMID } = useVisa(); // Use the useVisa hook to get visaMID
  const [searchParams] = useSearchParams(); // Call useSearchParams at the top level
  const [visaDetails, setVisaDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [message, setMessage] = useState(""); // Added for approval/rejection feedback
  const [managerComment, setManagerComment] = useState(""); // State for manager's comment

  const visaMasterId=  searchParams.get("visaMID");
  console.log("visaMasterId", visaMasterId);


  useEffect(() => {
    console.log("Manager useEffect running.");
    console.log("visaMID from context:", visaMID);
    console.log("location.state:", location.state);
    console.log("searchParams object:", searchParams);
    console.log("searchParams.get('visaMID'):", searchParams.get("visaMID"));

  

    const fetchVisaDetails = async (idToFetch) => {
      console.log("Fetching details for ID:", idToFetch);
      try {
        const response = await fetch(`http://107.111.159.50:8001/api/Visa/GetEmployeeSubmittedVISADetails?VisaMID=${idToFetch}`);
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
        }
        const result = await response.json();
        if (result.status) {
          setVisaDetails(result.data);
        } else {
          setError(result.message || "Failed to fetch visa details.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Determine the source of visaMID
    let effectiveVisaMID = visaMID; // 1. Try from context
    console.log("Step 1 - visaMID from context:", effectiveVisaMID);

    if (!effectiveVisaMID) {
      effectiveVisaMID = location.state?.visaMID; // 2. Try from navigation state
      console.log("Step 2 - visaMID from location.state:", effectiveVisaMID);
    }
    
    if (!effectiveVisaMID) {
      effectiveVisaMID = searchParams.get("visaMID"); // 3. Try from URL query params
      console.log("Step 3 - visaMID from searchParams:", effectiveVisaMID);
    }

    console.log("Final effectiveVisaMID:", effectiveVisaMID);

    if (effectiveVisaMID) {
      fetchVisaDetails(effectiveVisaMID);
    } else {
      setError("VisaMID not found. Please access this page with a valid VisaMID in the URL (e.g., ?visaMID=123).");
      setLoading(false);
    }
  }, [visaMID, location.state, searchParams]); // Use searchParams in dependencies

  if (loading) {
    return <div className="manager-form-bg">Loading visa details...</div>;
  }

  if (error) {
    return <div className="manager-form-bg">Error: {error}</div>;
  }

  if (!visaDetails) {
    return <div className="manager-form-bg">No visa details found.</div>;
  }

  // Destructure data from visaDetails, falling back to location.state if needed
  const {
    mEmpId,
    initiatedOnBehalfOf,
    isEmpInitiated,
    mProjectID,
    projectName,
    toCountry,
    travelFrom,
    travelTo,
    travelPurpose,
    isUnitedStates,
    mCountryID,
    country,
    currentAddress,
    passportNumber,
    nameInPassport,
    dob,
    personalEmailID,
    officialEmailID,
    mobileNumber,
    telOfficeExtn,
    isAlreadyHolds,
    visaType,
    visaValidityFrom,
    visaValidityTo,
    numberofEntries,
    isVisaObtained,
    newVisaType,
    newVisaValidityFrom,
    newVisaValidityTo,
    dateofIssue,
    countriesVisitedPast,
    dateOfInterview,
    noOfEntry_Korea,
    noOfEntryJustification_Kor,
  } = visaDetails;

  const handleTransferWorkflow = () => {
    // Pass visaDetails and visaMID to the next component in the workflow
    navigate("/team-head", { state: { data: visaDetails, visaMID } });
  };

  const handleApprovalSubmit = async (isApproved) => {
    // if (!visaMID || !visaDetails) {
    //   setMessage("Visa details not available for action.");
    //   return;
    // }

    const payload = {
      visaMasterId: visaMasterId, // Ensure visaMID is a number
      justification: managerComment,
      noOfEntryKorea: visaDetails.noOfEntry_Korea || 0, // Get from visaDetails, default to 0
       mempid: 16843,
  actionKeyName: isApproved ? "Approve" : "Reject"
    };

    try {
      const response = await fetch("http://107.111.159.50:8001/api/Visa/ManagerApprovalSubmit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.json();
        console.error("API Error:", errorBody);
        throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log("Submission successful:", result);
      setMessage(isApproved ? "Request Approved Successfully!" : "Request Rejected Successfully!");
      // Optionally, you can navigate away or disable buttons after successful submission
    } catch (error) {
      console.error("Failed to submit approval/rejection:", error);
      setMessage(`Failed to ${isApproved ? "approve" : "reject"} request.`);
    }
  };

  const handleApprove = () => {
    handleApprovalSubmit(true);
  };

  const handleReject = () => {
    handleApprovalSubmit(false);
  };

  const handleCommentChange = (e) => {
    setManagerComment(e.target.value);
  };

  const handleDownload = (file) => {
    if (file.url) {
      const link = document.createElement("a");
      link.href = file.url;
      link.download = file.name;
      link.click();
    } else {
      const blob = new Blob([file.content || "Sample File Content"], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="manager-form-bg">
      <form className="manager-form-main">
        <div className="manager-top-row">
          <div className="manager-left-form">
            <div className="manager-form-label">Initiation Type</div>
            <div className="manager-radio-row">
              <label
                className={`radio-label ${
                  isEmpInitiated ? "active" : ""
                }`}
              >
                <input type="radio" checked={isEmpInitiated} disabled />{" "}
                For Me
              </label>
              <label
                className={`radio-label ${
                  !isEmpInitiated ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  checked={!isEmpInitiated}
                  disabled
                />{" "}
                For My Reportee
              </label>
            </div>
            <div className="manager-form-label mt-28">Project Details</div>
            <div className="manager-form-sub-label">
              Project <span className="required">*</span>
            </div>
            <select value={projectName} disabled className="manager-input">
              <option value={projectName}>{projectName}</option>
            </select>
          </div>
        </div>
        <div className="manager-section-label">Personal Information</div>
        <div className="manager-row">
          <div className="manager-col-3">
            <div className="manager-form-sub-label">
              Passport Number <span className="required">*</span>
            </div>
            <input
              type="text"
              value={passportNumber || ""}
              disabled
              className="manager-input"
            />
          </div>
          <div className="manager-col-3">
            <div className="manager-form-sub-label">
              Full Name (As in Passport) <span className="required">*</span>
            </div>
            <input
              type="text"
              value={nameInPassport || ""}
              disabled
              className="manager-input"
            />
          </div>
          <div className="manager-col-3">
            <div className="manager-form-sub-label">
              Date of Birth <span className="required">*</span>
            </div>
            <input type="text" value={dob ? dayjs(dob).format("DD-MMM-YYYY") : ""} disabled className="manager-input" />
          </div>
        </div>
        <div className="manager-row">
          <div className="manager-col-1">
            <div className="manager-form-sub-label">
              Current Address <span className="required">*</span>
            </div>
            <input
              type="text"
              value={currentAddress || ""}
              disabled
              className="manager-input"
              placeholder="Enter your Address"
            />
          </div>
        </div>
        <div className="manager-row">
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              State / Province / Region <span className="required">*</span>
            </div>
            {/* State is not directly in visaDetails, might need to be derived or omitted */}
            <input type="text" value="N/A" disabled className="manager-input" />
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Email ID (Personal) <span className="required">*</span>
            </div>
            <input
              type="email"
              value={personalEmailID || ""}
              disabled
              className="manager-input"
            />
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Email ID (Official) <span className="required">*</span>
            </div>
            <input
              type="email"
              value={officialEmailID || ""}
              disabled
              className="manager-input"
            />
          </div>
        </div>
        <div className="manager-row">
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Mobile Number <span className="required">*</span>
            </div>
            <input
              type="text"
              value={mobileNumber || ""}
              disabled
              className="manager-input"
            />
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Office Number (EXT no) <span className="required">*</span>
            </div>
            <input
              type="text"
              value={telOfficeExtn || ""}
              disabled
              className="manager-input"
            />
          </div>
        </div>
        <div className="manager-section-label">Travel Information</div>
        <div className="manager-row">
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Place to Travel <span className="required">*</span>
            </div>
            <input type="text" value={country || ""} disabled className="manager-input" />
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Purpose of Travel <span className="required">*</span>
            </div>
            <input
              type="text"
              value={travelPurpose || ""}
              disabled
              className="manager-input"
            />
          </div>
        </div>
        <div className="manager-row">
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              From <span className="required">*</span>
            </div>
            <input
              type="text"
              value={travelFrom ? dayjs(travelFrom).format("DD-MMM-YYYY") : ""}
              disabled
              className="manager-input"
            />
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              To <span className="required">*</span>
            </div>
            <input
              type="text"
              value={travelTo ? dayjs(travelTo).format("DD-MMM-YYYY") : ""}
              disabled
              className="manager-input"
            />
          </div>
        </div>
        <div className="manager-section-label">
          Visa Information (Korea Requirements)
        </div>
        <div className="manager-row">
          <div className="manager-col-2">
            <div className="manager-form-sub-label">No of Entry</div>
            <div className="manager-radio-row">
              <label
                className={`radio-label ${
                  noOfEntry_Korea === 1 ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  checked={noOfEntry_Korea === 1}
                  disabled
                />{" "}
                Single
              </label>
              <label
                className={`radio-label ${
                  noOfEntry_Korea === 2 ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  checked={noOfEntry_Korea === 2}
                  disabled
                />{" "}
                Multiple (3 years Validity)
              </label>
            </div>
          </div>
          <div className="manager-col-2">
            <div className="manager-form-sub-label">
              Are you Holding any Valid Visa
            </div>
            <div className="manager-radio-row">
              <label
                className={`radio-label ${
                  isAlreadyHolds ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  checked={isAlreadyHolds}
                  disabled
                />{" "}
                Yes
              </label>
              <label
                className={`radio-label ${
                  !isAlreadyHolds ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  checked={!isAlreadyHolds}
                  disabled
                />{" "}
                No
              </label>
            </div>
          </div>
        </div>
        {/* Existing Visa Details Table - This data is not directly in visaDetails, might need a separate API or omit */}
        {/* For now, this table will be empty as visaRows is not part of visaDetails */}
        <div className="manager-table-wrap">
          <table className="manager-table">
            <thead>
              <tr>
                <th>Country</th>
                <th>Visa Type</th>
                <th>Valid From</th>
                <th>Valid To</th>
                <th>Entries</th>
              </tr>
            </thead>
            <tbody>
              {/* Map over existingVisaDetails if available, otherwise show empty or a message */}
              <tr>
                <td colSpan="5">No existing visa details provided in this response.</td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Attachment details are not in visaDetails, hiding this section for now */}
        {/* <div className="manager-form-sub-label mb-8">Attachment</div>
        <div className="manager-attachment-row">
          {attachment?.map((file, idx) => (
            <div className="manager-attach-chip" key={idx}>
              <img
                src={pdfIcon}
                alt="PDF"
                className="manager-attach-pdf-icon"
              />
              <div className="manager-attach-chip-details">
                <div className="manager-attach-file">{file.name}</div>
                <div className="manager-attach-date">
                  {file.date} &nbsp; | &nbsp; {file.time} &nbsp; | &nbsp;{" "}
                  {file.size}
                </div>
              </div>
              <button
                type="button"
                className="manager-attach-chip-download"
                onClick={() => handleDownload(file)}
              >
                <img
                  src={downloadIcon}
                  alt="Download"
                  className="manager-download-icon"
                />
              </button>
            </div>
          ))}
        </div> */}
        <div className="manager-form-sub-label mb-8">
          Comment (Max 500 Chars)
        </div>
        <textarea
          maxLength={500}
          value={managerComment}
          onChange={handleCommentChange}
          className="manager-input manager-comment-textarea"
        />
        <div className="manager-submit-row">
          <button
            type="button"
            className="manager-reject-btn"
            onClick={handleReject}
          >
            Reject
          </button>
          <button
            type="button"
            className="manager-approve-btn"
            onClick={handleApprove}
          >
            Approve
          </button>
        </div>
        {message && <div className="manager-message">{message}</div>}
        <div
          className="manager-transfer-row"
          onClick={handleTransferWorkflow}
          style={{ cursor: "pointer" }}
        >
          <span className="manager-sync-icon">
            <img src={refreshSyncIcon} alt="Sync" width={28} height={28} />
          </span>
          <span className="manager-transfer-label">Transfer Workflow</span>
          <span className="manager-transfer-arrow">
            <svg width="22" height="22" fill="none" viewBox="0 0 22 22">
              <path
                d="M8 6l6 5-6 5"
                stroke="#000000ff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </form>
    </div>
  );
};

export default Manager;
