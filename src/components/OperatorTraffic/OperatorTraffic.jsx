import React, { useState, useEffect, useContext } from "react";
import "./OperatorTraffic.css";
import Endpoints from "../../api/endpoint";
import { AuthContext } from "../../context/AuthContext";
import * as XLSX from "xlsx";

const OperatorTraffic = () => {
  const [activeTab, setActiveTab] = useState("live");
  const { userData } = useContext(AuthContext);

  // Get local date formatted as YYYY-MM-DD
  const getTodayString = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = getTodayString();

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [liveTraffic, setLiveTraffic] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [secondsAgo, setSecondsAgo] = useState(0);

  const [historyTraffic, setHistoryTraffic] = useState([]);

  const [selectedConnect, setSelectedConnect] = useState("All");
  const [selectedUser, setSelectedUser] = useState("All");
  const [selectedSenderId, setSelectedSenderId] = useState("All");

  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleResetFilters = () => {
  setSelectedConnect("All");
  setSelectedUser("All");
  setSelectedSenderId("All");
  setHistoryTraffic([]);
};

  const connectNames = [
  "All",
  ...new Set(
    historyTraffic.map((item) => item.connectName)
  ),
];

const userNames = [
  "All",
  ...new Set(historyTraffic.map((item) => item.userName).filter(Boolean)),
];

const senderIds = [
  "All",
  ...new Set(historyTraffic.map((item) => item.senderId).filter(Boolean)),
];

  //Live Traffic
 const getCurrentTelcoSummary = async ({ isInitial = false } = {}) => {
  // Only show full-table loader on initial load or when table is empty
  if (isInitial || liveTraffic.length === 0) {
    setLoading(true);
  } else {
    setIsRefreshing(true); // Optional subtle indicator without unmounting rows
  }

  try {
    const response = await fetch(Endpoints.get("currentTelcoSummary"), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: userData?.authJwtToken || "",
      },
    });

    const text = await response.text();
    console.log("Raw Response:", text);

    try {
      const json = JSON.parse(text);

      if (json.code === 14000) {
        setLiveTraffic(json.data || []);
      } else {
        setLiveTraffic([]);
      }
    } catch {
      const matches = [
        ...text.matchAll(
          /summaryDate=(.*?), totalSubmit=(.*?), totalDelivered=(.*?), totalFailed=(.*?), totalAwaited=(.*?), smscId=(.*?)\]/g
        ),
      ];

      const parsedData = matches.map((match) => ({
        summaryDate: match[1].trim(),
        totalSubmit: match[2].trim(),
        totalDelivered: match[3].trim(),
        totalFailed: match[4].trim(),
        totalAwaited: match[5].trim(),
        smscId: match[6].trim(),
      }));

      setLiveTraffic(parsedData);
    }

    setSecondsLeft(15);
  } catch (error) {
    console.error(error);
    setLiveTraffic([]);
  } finally {
    setLoading(false);
    setIsRefreshing(false);
  }
};

const [secondsLeft, setSecondsLeft] = useState(15);

useEffect(() => {
  if (activeTab !== "live") return;

  setSecondsLeft(15);
  getCurrentTelcoSummary({ isInitial: true });

  const interval = setInterval(() => {
    getCurrentTelcoSummary({ isInitial: false });
  }, 15000);

  return () => clearInterval(interval);
}, [activeTab]);

useEffect(() => {
  if (activeTab !== "live") return;

  const timer = setInterval(() => {
    setSecondsLeft((prev) => (prev <= 1 ? 15 : prev - 1));
  }, 1000);

  return () => clearInterval(timer);
}, [activeTab]);

//Traffic History
const getConnectSummary = async () => {
   setLoading(true);
   try {
    const payload = {
      loggedInUserName: userData.username,
      fromDate,
      toDate,
    };

    const response = await Endpoints.post(
      "connectSummary",
      payload,
      userData.authJwtToken
    );

    console.log("Connect Summary :", response);

    if (response.code === 14000) {
      setHistoryTraffic([...(response.data.grid || [])].reverse());
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

//Total count of live traffic
const totalsLive = liveTraffic.reduce(
  (acc, item) => {
    acc.submit += Number(item.totalSubmit || 0);
    acc.delivered += Number(item.totalDelivered || 0);
    acc.failed += Number(item.totalFailed || 0);
    acc.awaited += Number(item.totalAwaited || 0);

    return acc;
  },
  {
    submit: 0,
    delivered: 0,
    failed: 0,
    awaited: 0,
  }
);

const [searchQuery, setSearchQuery] = useState("");

const filteredHistoryTraffic = historyTraffic.filter((item) => {
  const matchesConnect =
    selectedConnect === "All" || item.connectName === selectedConnect;
    
  const matchesUser =
    selectedUser === "All" || item.userName === selectedUser;
    
  const matchesSender =
    selectedSenderId === "All" || item.senderId === selectedSenderId;

  // Search input matching (case-insensitive check on connectName)
  const matchesSearch =
    !searchQuery ||
    (item.connectName &&
      item.connectName.toLowerCase().includes(searchQuery.toLowerCase().trim()));

  return matchesConnect && matchesUser && matchesSender && matchesSearch;
});

////Total count of traffic history
const totals =
  filteredHistoryTraffic.length > 0
    ? filteredHistoryTraffic.reduce(
        (acc, row) => {
          acc.submit += Number(row.totalSubmit || 0);
          acc.delivered += Number(row.totalDelivered || 0);
          acc.failed += Number(row.totalFailed || 0);
          acc.awaited += Number(row.totalAwaited || 0);

          return acc;
        },
        {
          submit: 0,
          delivered: 0,
          failed: 0,
          awaited: 0,
        }
      )
    : { submit: 0, delivered: 0, failed: 0, awaited: 0 };

// Helper function to trigger toast notification
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(""), 3000); // Auto-clear after 3 seconds
  };

  // Generate dynamic file name based on selected dates
  const getFileName = (extension) => {
    const start = fromDate || "start";
    const end = toDate || "end";
    return `operator-traffic-history_${start}_to_${end}.${extension}`;
  };

  // Helper to format table row data for export safely
  const formatExportData = (data = filteredHistoryTraffic) => {
  return data.map((row) => {
    const submit = Number(row.totalSubmit) || 0;
    const delivered = Number(row.totalDelivered) || 0;
    const failed = Number(row.totalFailed) || 0;
    const awaited = Number(row.totalAwaited) || 0;

    const deliveredPercent =
      submit === 0 ? "0%" : `${((delivered / submit) * 100).toFixed(1)}%`;
    const failedPercent =
      submit === 0 ? "0%" : `${((failed / submit) * 100).toFixed(1)}%`;
    const awaitedPercent =
      submit === 0 ? "0%" : `${((awaited / submit) * 100).toFixed(1)}%`;

    return {
      "SUMMARY DATE": row.summaryDate || "",
      "CONNECT NAME": row.connectName || "",
      "USERNAME": row.userName || "",
      "SENDER ID": row.senderId || "",
      "SUBMIT": `${submit.toLocaleString()} (100%)`,
      "DELIVERED": `${delivered.toLocaleString()} (${deliveredPercent})`,
      "FAILED": `${failed.toLocaleString()} (${failedPercent})`,
      "AWAITED": `${awaited.toLocaleString()} (${awaitedPercent})`,
    };
  });
};

  // Safe file downloader utility
  const triggerDownload = (blob, fileName) => {
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export to CSV
const handleExportCSV = () => {
  try {
    if (!filteredHistoryTraffic || filteredHistoryTraffic.length === 0) {
      showToast("No Data To Download");
      return;
    }

    const dataToExport = formatExportData(filteredHistoryTraffic);
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, getFileName("csv"));

    showToast("Exported in csv");
  } catch (err) {
    console.error("CSV Export failed:", err);
  }
};

// Export to XLSX
const handleExportXLSX = () => {
  try {
    if (!filteredHistoryTraffic || filteredHistoryTraffic.length === 0) {
      showToast("No Data To Download");
      return;
    }

    const dataToExport = formatExportData(filteredHistoryTraffic);
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Traffic History");

    // Write as array buffer to prevent browser fs crashes
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    triggerDownload(blob, getFileName("xlsx"));

    showToast("Exported in xlsx");
  } catch (err) {
    console.error("XLSX Export failed:", err);
  }
};

  return (
    <div className="operator-traffic">
     {toastMessage && (
        <div className="toast-message">
            <i className="fa-regular fa-circle-check"></i>
            {toastMessage}
        </div>
        )} 

      {/* Heading */}

      <div className="operator-traffic-header">
        <h1>Operator Traffic</h1>

        <p>
          Home / Operator Traffic · Submit, delivery &
          failure counts by operator connect
        </p>
      </div>

      {/* Tabs */}

      <div className="traffic-tabs">

        <button
            className={`tab ${
            activeTab === "live" ? "active" : ""
            }`}
            onClick={() => setActiveTab("live")}
        >
            Live Traffic
        </button>

        <button
            className={`tab ${
            activeTab === "history" ? "active" : ""
            }`}
            onClick={() => setActiveTab("history")}
        >
            Traffic History
        </button>

        </div>

      {/* Summary Cards */}
    {activeTab === "live" && (
      <>
      <div className="traffic-cards">
        <div className="traffic-card">
          <div className="card-icon yellow">
            <i className="fa-regular fa-paper-plane"></i>
          </div>
          <div>
            <span>Total Submit</span>
            <h2>
            {totalsLive.submit
                ? totalsLive.submit.toLocaleString()
                : "-"}
            </h2>
          </div>

        </div>

        <div className="traffic-card">

          <div className="card-icon green">
            <i className="fa-solid fa-check"></i>
          </div>

          <div>
            <span>Total Delivered</span>
            <h2>
            {totalsLive.delivered
                ? totalsLive.delivered.toLocaleString()
                : "-"}
            </h2>
          </div>

        </div>

        <div className="traffic-card">

          <div className="card-icon red">
            <i className="fa-solid fa-xmark"></i>
          </div>

          <div>
            <span>Total Failed</span>
            <h2>
            {totalsLive.failed
                ? totalsLive.failed.toLocaleString()
                : "-"}
            </h2>
          </div>

        </div>

        <div className="traffic-card">

          <div className="card-icon blue">
            <i className="fa-regular fa-clock"></i>
          </div>

          <div>
            <span>Total Awaited</span>
            <h2>
            {totalsLive.awaited
                ? totalsLive.awaited.toLocaleString()
                : "-"}
            </h2>
          </div>
        </div>

      </div>

      <div className="traffic-table-card">
        <div className="table-toolbar">
          <div className="search-box">

            <i className="fa-solid fa-magnifying-glass"></i>

            <input
              type="text"
              placeholder="Search connect..."
            />

          </div>

         <div className="live-status">
            <span className="dot"></span>

            <span className="live-text">
                Live tracking
            </span>

            <span className="updated">
                Updated {secondsLeft}s ago
            </span>
          </div>

          <div className="rows-count">
           {liveTraffic.length} of {liveTraffic.length} connects
          </div>

        </div>

        <table className="operator-traffic-table">

          <thead>
            <tr>
              <th>SUMMARY DATE</th>
              <th>CONNECT NAME</th>
              <th>SUBMIT</th>
              <th>DELIVERED</th>
              <th>FAILED</th>
              <th>AWAITED</th>
            </tr>

          </thead>

          <tbody>
        {loading ? (
            <tr>
            <td colSpan="6">
                <div className="table-loader">
                <div className="spinner"></div>
                <p>Loading live traffic...</p>
                </div>
            </td>
            </tr>
        ) : liveTraffic.length === 0 ? (
            <tr>
            <td colSpan="6"className="operator-empty-state-cell">
                  <div className="operator-empty-state">
                  <div className="operator-empty-icon">
                      <i className="fa-solid fa-chart-line"></i>
                  </div>
                  <h3>No data for this range</h3>
                  <p>
                      There's no DR activity between the selected dates.
                      <br />
                      Try selecting a wider date range.
                  </p>
                  </div>
                </td>
            </tr>
        ) : (
            liveTraffic.map((item, index) => {
            const submit = Number(item.totalSubmit);
            const delivered = Number(item.totalDelivered);
            const failed = Number(item.totalFailed);
            const awaited = Number(item.totalAwaited);

            const deliveredPercent =
                submit === 0 ? "0%" : `${((delivered / submit) * 100).toFixed(1)}%`;

            const failedPercent =
                submit === 0 ? "0%" : `${((failed / submit) * 100).toFixed(1)}%`;

            const awaitedPercent =
                submit === 0 ? "0%" : `${((awaited / submit) * 100).toFixed(1)}%`;

            return (
                <tr key={index}>
                <td>{item.summaryDate}</td>

                <td>
                    <div className="connect-name">
                    <div className="connect-avatar">
                        {item.smscId.charAt(0)}
                    </div>

                    {item.smscId}
                    </div>
                </td>

                <td className="submit">
                    {submit.toLocaleString()}
                    <br />
                    <small>100%</small>
                </td>

                <td>
                    <div className="green-text">
                    {delivered.toLocaleString()}
                    </div>
                    <small>{deliveredPercent}</small>
                </td>

                <td>
                    <div className="red-text">
                    {failed.toLocaleString()}
                    </div>
                    <small>{failedPercent}</small>
                </td>

                <td>
                    <div className="yellow-text">
                    {awaited.toLocaleString()}
                    </div>
                    <small>{awaitedPercent}</small>
                </td>
                </tr>
            );
            })
        )}
        </tbody>
        </table>

      </div>
      </>

      )}
  {/* Filter */}
  {activeTab === "history" && (
  <>
  <div className="history-filter-card">
  <div className="history-filter-group">
    <div className="history-field">
      <label>FROM</label>
      <input
        type="date"
        value={fromDate}
        max={today}
        onChange={(e) => setFromDate(e.target.value)}
      />
    </div>

    <div className="history-field">
      <label>TO</label>
      <input
        type="date"
        value={toDate}
        max={today}
        onChange={(e) => setToDate(e.target.value)}
      />
    </div>
  </div>

  <div className="history-buttons">
    <button className="reset-btn" onClick={handleResetFilters}>Reset</button>

    <button className="submit-btn" onClick={getConnectSummary}>
      Submit
    </button>
  </div>
</div>

<div className="history-secondary-card">
  {/* CONNECT NAME */}
  <div className="history-field">
    <label>CONNECT NAME</label>
    <select
      value={selectedConnect}
      onChange={(e) => setSelectedConnect(e.target.value)}
    >
      {connectNames.map((connect) => (
        <option key={connect} value={connect}>
          {connect === "All" ? "All Connect Name" : connect}
        </option>
      ))}
    </select>
  </div>

  {/* BREAK DOWN BY (OPTIONAL) */}
  <div className="breakdown-section">
    <div className="breakdown-header">
      <i className="fa-solid fa-bars-staggered"></i>
      <span>BREAK DOWN BY (OPTIONAL)</span>
    </div>

    <div className="breakdown-fields">
      {/* USERNAME */}
      <div className="history-field">
        <label>USERNAME</label>
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          {userNames.map((user) => (
            <option key={user} value={user}>
              {user === "All" ? "Select Username" : user}
            </option>
          ))}
        </select>
      </div>

      {/* SENDER ID */}
      <div className="history-field">
        <label>SENDER ID</label>
        <select
          value={selectedSenderId}
          onChange={(e) => setSelectedSenderId(e.target.value)}
        >
          {senderIds.map((sender) => (
            <option key={sender} value={sender}>
              {sender === "All" ? "Select Sender Id" : sender}
            </option>
          ))}
        </select>
      </div>
    </div>
  </div>
</div>


  <div className="traffic-cards">
    <div className="traffic-card">
      <div className="card-icon yellow">
        <i className="fa-regular fa-paper-plane"></i>
      </div>

      <div>
        <span>Total Submit</span>
        <h2>
        {totals
            ? totals.submit.toLocaleString()
            : "-"}
        </h2>
      </div>

    </div>

    <div className="traffic-card">
      <div className="card-icon green">
        <i className="fa-solid fa-check"></i>
      </div>

      <div>
        <span>Total Delivered</span>
        <h2>
        {totals
            ? totals.delivered.toLocaleString()
            : "-"}
        </h2>
      </div>

    </div>

    <div className="traffic-card">
      <div className="card-icon red">
        <i className="fa-solid fa-xmark"></i>
      </div>

      <div>
        <span>Total Failed</span>
        <h2>
        {totals
            ? totals.failed.toLocaleString()
            : "-"}
        </h2>
      </div>

    </div>

    <div className="traffic-card">
      <div className="card-icon blue">
        <i className="fa-regular fa-clock"></i>
      </div>

      <div>
        <span>Total Awaited</span>
        <h2>
        {totals
            ? totals.awaited.toLocaleString()
            : "-"}
        </h2>
      </div>
    </div>
  </div>

  {/* Table */}

  <div className="traffic-table-card">
    <div className="table-toolbar">
      <div className="search-box">

        <i className="fa-solid fa-magnifying-glass"></i>

        <input
        type="text"
        placeholder="Search connect..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      </div>

      <div className="wrap-buttons">
      <div className="export-buttons">
        <button onClick={handleExportCSV}>
          <i className="fa-solid fa-download"></i>
          CSV
        </button>

        <button onClick={handleExportXLSX}>
          <i className="fa-solid fa-download"></i>
          XLSX
        </button>
      </div>

      <div className="rows-count">
      {filteredHistoryTraffic.length} of {historyTraffic.length} connects
    </div>
      </div>

    </div>

    <table className="operator-traffic-table">
    <thead>
      <tr>
        <th>SUMMARY DATE</th>
        <th>CONNECT NAME</th>
        <th>USERNAME</th>
        <th>SENDER ID</th>
        <th>SUBMIT</th>
        <th>DELIVERED</th>
        <th>FAILED</th>
        <th>AWAITED</th>
      </tr>
    </thead>

    <tbody>
      {loading ? (
        <tr>
          <td colSpan="6">
            <div className="table-loader">
              <div className="spinner"></div>
              <p>Loading traffic history...</p>
            </div>
          </td>
        </tr>
      ) : filteredHistoryTraffic.length === 0 ? (
        <tr>
          <td colSpan="6" className="operator-empty-state-cell">
            <div className="operator-empty-state">
              <div className="operator-empty-icon">
                <i className="fa-solid fa-chart-line"></i>
              </div>
              <h3>No data found</h3>
              <p>
                There's no DR activity matching your selected filters.
                <br />
                Try adjusting your filter options or selecting a wider date range.
              </p>
            </div>
          </td>
        </tr>
      ) : (
        filteredHistoryTraffic.map((row, index) => {
          const submit = Number(row.totalSubmit) || 0;
          const delivered = Number(row.totalDelivered) || 0;
          const failed = Number(row.totalFailed) || 0;
          const awaited = Number(row.totalAwaited) || 0;

          const deliveredPercent =
            submit === 0
              ? "0%"
              : `${((delivered / submit) * 100).toFixed(1)}%`;

          const failedPercent =
            submit === 0
              ? "0%"
              : `${((failed / submit) * 100).toFixed(1)}%`;

          const awaitedPercent =
            submit === 0
              ? "0%"
              : `${((awaited / submit) * 100).toFixed(1)}%`;

          return (
            <tr key={index}>
              <td>{row.summaryDate}</td>

              <td>
                <div className="connect-name">
                  <div className="connect-avatar">
                    {row.connectName ? row.connectName.charAt(0) : "N"}
                  </div>

                  {row.connectName}
                </div>
              </td>

              <td>
                {row.userName}
              </td>

              <td>
                {row.senderId}
              </td>

              <td className="submit">
                {submit.toLocaleString()}
                <br />
                <small>100%</small>
              </td>

              <td>
                <div className="green-text">
                  {delivered.toLocaleString()}
                </div>
                <small>{deliveredPercent}</small>
              </td>

              <td>
                <div className="red-text">
                  {failed.toLocaleString()}
                </div>
                <small>{failedPercent}</small>
              </td>

              <td>
                <div className="yellow-text">
                  {awaited.toLocaleString()}
                </div>
                <small>{awaitedPercent}</small>
              </td>
            </tr>
          );
        })
      )}
    </tbody>
  </table>

  </div>
</>
)}

    </div>
  );
};

export default OperatorTraffic;