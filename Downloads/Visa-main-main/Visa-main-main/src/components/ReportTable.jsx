import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom'; // Import useLocation
// import { useSelector } from "react-redux";
import "../style/ReportTable.css";

const ReportTable = () => {
  const location = useLocation(); // Get location object
  const [searchParams] = useSearchParams();
  // const instanceIdfromStore = useSelector((state) => state);
  // console.log("instanceIdfromStore", instanceIdfromStore);

  const [transactionDetails, setTransactionDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Get instanceId from navigation state, fallback to searchParams for direct URL access if needed
  const instanceId = location.state?.instanceId || searchParams.get('InstanceID');

  const getTransactionDetailsHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://107.108.74.195/NDAServices/api/NDARenewal/GetTransactionHistoryDetails?InstanceID=${instanceId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTransactionDetails(data);
    } catch (e) {
      setError(e.message);
      console.error("Failed to fetch transaction details:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (instanceId) {
      getTransactionDetailsHistory();
    } else {
      setLoading(false);
      // Optionally, set an error or handle missing instanceId
      setError("Instance ID is missing.");
    }
  }, [instanceId]);

  console.log("transactionDetails", transactionDetails);

  return (
    <div className="report-table-container">
      <h2>Workflow History</h2>
      <p><strong>Instance ID:</strong> {instanceId || "Not Available"}</p> {/* Display Instance ID */}
      {loading && <p className="loading-message">Loading history...</p>}
      {error && <p className="error-message">Error: {error}</p>}
      {!loading && !error && transactionDetails.length === 0 && (
        <p className="empty-message">No workflow history found.</p>
      )}
      {!loading && !error && transactionDetails.length > 0 && (
        <table className="report-table">
          <thead>
            <tr>
              <th>State</th>
              <th>User</th>
              <th>Action</th>
              <th>Acted On</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {transactionDetails.map((row, index) => (
              // Using index as key if row.id is not guaranteed to be unique or present
              <tr key={row.id || index}>
                <td>{row.State}</td>
                <td>{row.User}</td>
                <td>{row.Action}</td>
                <td>{row.ActedOn}</td>
                <td>{row.Comments}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ReportTable;
