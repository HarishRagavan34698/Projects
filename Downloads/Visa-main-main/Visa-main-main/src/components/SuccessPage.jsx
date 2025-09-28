import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from "dayjs";
import '../style/SuccessPage.css';
import pdfIcon from "../assets/pdf-icon.svg";
import downloadIcon from "../assets/download.svg";
import { fetchVisaDetailsByMID } from '../api/api';
import { useVisa } from '../context/VisaContext';

const SuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { visaMID } = useVisa();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we have form data passed through location state, use it
    if (location.state?.formData) {
      setFormData(location.state.formData);
      setLoading(false);
    } 
    // Otherwise, try to fetch it using visaMID
    else if (visaMID) {
      fetchFormData(visaMID);
    } else {
      setLoading(false);
    }
  }, [location.state, visaMID]);

  const fetchFormData = async (id) => {
    try {
      // Replace with your actual API endpoint
      const response = await fetch(`http://107.111.159.50:8001/api/Visa/GetVisaDetails?visaMID=${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch form data');
      }
      const data = await response.json();
      setFormData(data.data);
    } catch (error) {
      console.error('Error fetching form data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="success-loading">Loading submission details...</div>;
  }

  if (!formData) {
    return (
      <div className="success-error">
        <h2>Error loading submission details</h2>
        <button onClick={() => navigate('/')}>Return to Home</button>
      </div>
    );
  }

  return (
    <div className="success-page-container">
      <div className="success-header">
        <h2>Invitation Type</h2>
        <div className="success-status-badge">Submitted</div>
      </div>
      
      <div className="success-section">
        <h3>Project Details</h3>
        <div className="success-field-row">
          <div className="success-field">
            <label>Project</label>
            <div className="success-value">{formData.projectName || "Not specified"}</div>
          </div>
        </div>
      </div>

      <div className="success-section">
        <h3>Personal Information</h3>
        <div className="success-field-row">
          <div className="success-field">
            <label>Passport Number</label>
            <div className="success-value">{formData.passportNumber || "Not specified"}</div>
          </div>
          <div className="success-field">
            <label>Date of Issue</label>
            <div className="success-value">
              {formData.dateOfIssue ? dayjs(formData.dateOfIssue).format('DD MMM, YYYY') : "Not specified"}
            </div>
          </div>
          <div className="success-field">
            <label>Date of Expiry</label>
            <div className="success-value">
              {formData.dateOfExpiry ? dayjs(formData.dateOfExpiry).format('DD MMM, YYYY') : "Not specified"}
            </div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field">
            <label>Full Name (As in Passport)</label>
            <div className="success-value">{formData.fullName || "Not specified"}</div>
          </div>
          <div className="success-field">
            <label>Date of Birth</label>
            <div className="success-value">
              {formData.dob ? dayjs(formData.dob).format('DD MMM, YYYY') : "Not specified"}
            </div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field wide">
            <label>Current Address</label>
            <div className="success-value">{formData.currentAddress || "Not specified"}</div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field">
            <label>Personal Email ID</label>
            <div className="success-value">{formData.personalEmailId || "Not specified"}</div>
          </div>
          <div className="success-field">
            <label>Official Email ID</label>
            <div className="success-value">{formData.officialEmailId || "Not specified"}</div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field">
            <label>Mobile Number</label>
            <div className="success-value">{formData.mobileNumber || "Not specified"}</div>
          </div>
          <div className="success-field">
            <label>Tel. Office Extn.</label>
            <div className="success-value">{formData.telOfficeExtn || "Not specified"}</div>
          </div>
        </div>
      </div>

      <div className="success-section">
        <h3>Travel Information</h3>
        <div className="success-field-row">
          <div className="success-field">
            <label>Place to Travel</label>
            <div className="success-value">{formData.toCountryName || "Not specified"}</div>
          </div>
          <div className="success-field">
            <label>Purpose of Travel</label>
            <div className="success-value">{formData.travelPurpose || "Not specified"}</div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field">
            <label>Travel From</label>
            <div className="success-value">
              {formData.travelFrom ? dayjs(formData.travelFrom).format('DD MMM, YYYY') : "Not specified"}
            </div>
          </div>
          <div className="success-field">
            <label>Travel To</label>
            <div className="success-value">
              {formData.travelTo ? dayjs(formData.travelTo).format('DD MMM, YYYY') : "Not specified"}
            </div>
          </div>
        </div>

        <div className="success-field-row">
          <div className="success-field">
            <label>No. of Entry</label>
            <div className="success-value">
              {formData.numberOfEntries === 1 ? "Single" : "Multiple"}
            </div>
          </div>
        </div>
      </div>

      {formData.isAlreadyHolds && (
        <div className="success-section">
          <h3>Existing Visa Information</h3>
          <div className="success-field-row">
            <div className="success-field">
              <label>Visa Type</label>
              <div className="success-value">{formData.visaType || "Not specified"}</div>
            </div>
            <div className="success-field">
              <label>Valid From</label>
              <div className="success-value">
                {formData.visaValidityFrom ? dayjs(formData.visaValidityFrom).format('DD MMM, YYYY') : "Not specified"}
              </div>
            </div>
            <div className="success-field">
              <label>Valid To</label>
              <div className="success-value">
                {formData.visaValidityTo ? dayjs(formData.visaValidityTo).format('DD MMM, YYYY') : "Not specified"}
              </div>
            </div>
          </div>
        </div>
      )}

      {formData.existingVisaDetails && formData.existingVisaDetails.length > 0 && (
        <div className="success-section">
          <h3>Visa Details</h3>
          <table className="success-table">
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
              {formData.existingVisaDetails.map((visa, index) => (
                <tr key={index}>
                  <td>{visa.country}</td>
                  <td>{visa.type}</td>
                  <td>{dayjs(visa.vFrom).format('DD MMM, YYYY')}</td>
                  <td>{dayjs(visa.vTo).format('DD MMM, YYYY')}</td>
                  <td>{visa.entries === 1 ? "Single" : "Multiple"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Attachments */}
      {formData.attachments && formData.attachments.length > 0 && (
        <div className="success-section">
          <h3>Attachment</h3>
          <div className="success-attachment-row">
            {formData.attachments.map((file, idx) => (
              <div className="success-attach-chip" key={idx}>
                <img src={pdfIcon} alt="PDF" className="success-attach-pdf-icon" />
                <div className="success-attach-chip-details">
                  <div className="success-attach-file">{file.name}</div>
                  <div className="success-attach-date">{file.date} &nbsp; | &nbsp; {file.time} &nbsp; | &nbsp; {file.size}</div>
                </div>
                {file.url && (
                  <a
                    href={file.url}
                    download={file.name}
                    className="success-attach-chip-download"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img src={downloadIcon} alt="Download" className="success-download-icon" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comment */}
      {typeof formData.comment === 'string' && formData.comment.trim().length > 0 && (
        <div className="success-section">
          <h3>Comment (Max 500 Chars)</h3>
          <div className="success-comment-box">{formData.comment}</div>
        </div>
      )}

      <div className="success-actions">
        <button
          type="button"
          className="success-reject-btn"
          onClick={() => navigate(`/manager?visaMID=${encodeURIComponent(visaMID || '')}`)}
        >
          Reject
        </button>
        <button
          type="button"
          className="success-approve-btn"
          onClick={() => navigate(`/manager?visaMID=${encodeURIComponent(visaMID || '')}`)}
        >
          Approve
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;