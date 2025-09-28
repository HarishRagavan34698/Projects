import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import refreshSyncIcon from "../assets/refresh_sync_icon.svg";
import pdfIcon from "../assets/pdf-icon.svg";
import downloadIcon from "../assets/download.svg";
import '../style/Team_head.css';
import { useVisa } from "../context/VisaContext"; // Import useVisa hook
import dayjs from "dayjs"; // Import dayjs for date formatting

const TeamHead = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { visaMID } = useVisa(); // Use the useVisa hook to get visaMID
  const [searchParams] = useSearchParams(); // Call useSearchParams at the top level
  const [visaDetails, setVisaDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [actionMessage, setActionMessage] = useState("");
  const [teamHeadComment, setTeamHeadComment] = useState(""); // State for team head's comment

  const visaMasterId=  searchParams.get("visaMID");
  console.log("visaMasterId", visaMasterId);

  useEffect(() => {
    const fetchVisaDetails = async (idToFetch) => {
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

    if (!effectiveVisaMID) {
      effectiveVisaMID = location.state?.visaMID; // 2. Try from navigation state
    }
    
    if (!effectiveVisaMID) {
      effectiveVisaMID = searchParams.get("visaMID"); // 3. Try from URL query params
    }
/*
    if (effectiveVisaMID) {
      fetchVisaDetails(effectiveVisaMID);
    } else {
      setError("VisaMID not found. Please access this page with a valid VisaMID in the URL (e.g., ?visaMID=123).");
      setLoading(false);
    }
    */
  }, [visaMID, location.state, searchParams]); // Use searchParams in dependencies


  if (loading) {
    return <div className="team-head-form-bg">Loading visa details...</div>;
  }

  if (error) {
    return <div className="team-head-form-bg">Error: {error}</div>;
  }

  if (!visaDetails) {
    return <div className="team-head-form-bg">No visa details found.</div>;
  }

  // Destructure data from visaDetails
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

  // Mock employeeInfo as it's not in the new API response
  const employeeInfo = {
    name: nameInPassport,
    id: mEmpId,
    division: "N/A", // Not in API
    designation: "N/A", // Not in API
  };

  const handleTransferWorkflow = () => {
    // Pass visaDetails and visaMID to the next component in the workflow
    navigate("/reportee", { state: { data: visaDetails, visaMID } });
  };

  const handleApprovalSubmit = async (isApproved) => {
    const effectiveVisaMID = visaMID || location.state?.visaMID || searchParams.get("visaMID");

    if (!effectiveVisaMID || !visaDetails) {
      setActionMessage("Visa details not available for action.");
      return;
    }

    const payload = {
      visaMasterId: visaMasterId,
      justification: teamHeadComment,
      noOfEntryKorea: visaDetails.noOfEntry_Korea || 0,
      mempid: 16843, // This seems to be a static value, adjust if necessary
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
      setActionMessage(isApproved ? "Request Approved Successfully!" : "Request Rejected Successfully!");
    } catch (error) {
      console.error("Failed to submit approval/rejection:", error);
      setActionMessage(`Failed to ${isApproved ? "approve" : "reject"} request.`);
    }
  };

  const handleApprove = () => {
    handleApprovalSubmit(true);
  };

  const handleReject = () => {
    handleApprovalSubmit(false);
  };

  const handleCommentChange = (e) => {
    setTeamHeadComment(e.target.value);
  };

  return (
    <div className="team-head-form-bg">
      <form className="team-head-form-main">

        {/* Initiation Type */}
       <div className="team-head-section-label" style={{marginBottom: 8}}>Initiation Type</div>
        <div className="initiation-type-group team-head-radio-row" style={{marginBottom: 24, gap: 28, display: 'flex', alignItems: 'center'}}>
          <label className="team-head-radio-label">
            <input
              type="radio"
              checked={isEmpInitiated}
              disabled
              className="team-head-radio-input"
            />
            <span className="team-head-radio-custom" />
            <span className="team-head-radio-text">For Me</span>
          </label>
          <label className="team-head-radio-label">
            <input
              type="radio"
              checked={!isEmpInitiated}
              disabled
              className="team-head-radio-input"
            />
            <span className="team-head-radio-custom" />
            <span className="team-head-radio-text">For My Reportee</span>
          </label>
        </div>


        {/* Employee Info */}
        <div className="team-head-section-label">Employee Information</div>
        <div className="team-head-table-wrap">
          <table className="team-head-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Employee ID</th>
                <th>Division</th>
                <th>Designation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{employeeInfo.name || "-"}</td>
                <td>{employeeInfo.id || "-"}</td>
                <td>{employeeInfo.division || "-"}</td>
                <td>{employeeInfo.designation || "-"}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Project Details */}
        <div className="team-head-section-label">Project Details</div>
        <div className="team-head-row">
          <div className="team-head-col-1">
            <div className="team-head-form-sub-label">
              Project <span className="required">*</span>
            </div>
            <select value={projectName} disabled className="team-head-input">
              <option value={projectName}>{projectName}</option>
            </select>
          </div>
        </div>

        {/* Personal Information */}
        <div className="team-head-section-label">Personal Information</div>
        <div className="team-head-row">
          <div className="team-head-col-3">
            <div className="team-head-form-sub-label">Passport Number <span className="required">*</span></div>
            <input type="text" value={passportNumber || ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-3">
            <div className="team-head-form-sub-label">Full Name (As in Passport) <span className="required">*</span></div>
            <input type="text" value={nameInPassport || ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-3">
            <div className="team-head-form-sub-label">Date of Birth <span className="required">*</span></div>
            <input type="text" value={dob ? dayjs(dob).format("DD-MMM-YYYY") : ""} disabled className="team-head-input" />
          </div>
        </div>
        <div className="team-head-row">
          <div className="team-head-col-1">
            <div className="team-head-form-sub-label">Current Address <span className="required">*</span></div>
            <input type="text" value={currentAddress || ""} disabled className="team-head-input" placeholder="Enter your Address" />
          </div>
        </div>
        <div className="team-head-row">
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">State / Province / Region <span className="required">*</span></div>
            <input type="text" value="N/A" disabled className="team-head-input" /> {/* State not in API */}
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Email ID (Personal) <span className="required">*</span></div>
            <input type="email" value={personalEmailID || ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Email ID (Official) <span className="required">*</span></div>
            <input type="email" value={officialEmailID || ""} disabled className="team-head-input" />
          </div>
        </div>
        <div className="team-head-row">
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Mobile Number <span className="required">*</span></div>
            <input type="text" value={mobileNumber || ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Office Number (EXT no) <span className="required">*</span></div>
            <input type="text" value={telOfficeExtn || ""} disabled className="team-head-input" />
          </div>
        </div>

        {/* Travel Information */}
        <div className="team-head-section-label">Travel Information</div>
        <div className="team-head-row">
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Place to Travel <span className="required">*</span></div>
            <input type="text" value={country || ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Purpose of Travel <span className="required">*</span></div>
            <input type="text" value={travelPurpose || ""} disabled className="team-head-input" />
          </div>
        </div>
        <div className="team-head-row">
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">From <span className="required">*</span></div>
            <input type="text" value={travelFrom ? dayjs(travelFrom).format("DD-MMM-YYYY") : ""} disabled className="team-head-input" />
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">To <span className="required">*</span></div>
            <input type="text" value={travelTo ? dayjs(travelTo).format("DD-MMM-YYYY") : ""} disabled className="team-head-input" />
          </div>
        </div>

        {/* Visa Information */}
        <div className="team-head-section-label">Visa Information (Korea Requirements)</div>
        <div className="team-head-row">
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">No of Entry</div>
            <div className="team-head-radio-row">
              <label className={`radio-label ${noOfEntry_Korea === 1 ? "active" : ""}`}>
                <input type="radio" checked={noOfEntry_Korea === 1} disabled /> Single
              </label>
              <label className={`radio-label ${noOfEntry_Korea === 2 ? "active" : ""}`}>
                <input type="radio" checked={noOfEntry_Korea === 2} disabled /> Multiple (3 years Validity)
              </label>
            </div>
          </div>
          <div className="team-head-col-2">
            <div className="team-head-form-sub-label">Are you Holding any Valid Visa</div>
            <div className="team-head-radio-row">
              <label className={`radio-label ${isAlreadyHolds ? "active" : ""}`}>
                <input type="radio" checked={isAlreadyHolds} disabled /> Yes
              </label>
              <label className={`radio-label ${!isAlreadyHolds ? "active" : ""}`}>
                <input type="radio" checked={!isAlreadyHolds} disabled /> No
              </label>
            </div>
          </div>
        </div>
        {/* Existing Visa Details Table - This data is not directly in visaDetails, might need a separate API or omit */}
        <div className="team-head-table-wrap">
          <table className="team-head-table">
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
              <tr>
                <td colSpan="5">No existing visa details provided in this response.</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Attachment details are not in visaDetails, hiding this section for now */}
        {/* <div className="team-head-form-sub-label mb-8">Attachment</div>
        <div className="team-head-attachment-row">
          {attachment.map((file, idx) => (
            <div className="team-head-attach-chip" key={idx}>
              <img src={pdfIcon} alt="PDF" className="team-head-attach-pdf-icon" />
              <div className="team-head-attach-chip-details">
                <div className="team-head-attach-file">{file.name}</div>
                <div className="team-head-attach-date">{file.date} &nbsp; | &nbsp; {file.time} &nbsp; | &nbsp; {file.size}</div>
              </div>
              <a
                href={file.url || "#"}
                download={file.name}
                className="team-head-attach-chip-download"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={downloadIcon} alt="Download" className="team-head-download-icon" />
              </a>
            </div>
          ))}
        </div> */}

        {/* Comment Box */}
        <div className="team-head-form-sub-label mb-8">Comment (Max 500 Chars)</div>
        <textarea
          maxLength={500}
          value={teamHeadComment}
          onChange={handleCommentChange}
          className="team-head-input team-head-comment-textarea"
        />

        {/* Approve/Reject Actions */}
        <div className="team-head-submit-row" style={{marginTop: 30, display: "flex", gap: 16, justifyContent: "flex-end"}}>
          <button type="button" className="team-head-reject-btn" style={{minWidth: 120}} onClick={handleReject}>Reject</button>
          <button type="button" className="team-head-approve-btn" style={{minWidth: 120}} onClick={handleApprove}>Approve</button>
        </div>
        {actionMessage && <div className="team-head-action-message">{actionMessage}</div>}

        {/* Transfer Workflow */}
        <div
          className="team-head-transfer-row"
          onClick={handleTransferWorkflow}
          style={{ cursor: "pointer", marginTop: 20 }}
        >
          <span className="team-head-sync-icon">
            <img src={refreshSyncIcon} alt="Sync" width={28} height={28} />
          </span>
          <span className="team-head-transfer-label">Transfer Workflow</span>
          <span className="team-head-transfer-arrow">
            <svg width="22" height="22" fill="none" viewBox="0 0 22 22">
              <path d="M8 6l6 5-6 5" stroke="#616FE3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </div>
      </form>
    </div>
  );
};

export default TeamHead;
