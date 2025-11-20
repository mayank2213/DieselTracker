/*
  AdminPage.jsx
  ----------------
  Admin dashboard component: shows cards (View Entries / Submit Entry) and the
  entries table with export functions. This file contains UI-only logic,
  data fetching for entries, and small export helpers (Excel/PDF/Print).

  Notes:
  - Keep UI behavior clear and well-documented.
  - The export helpers use third-party libs (xlsx, jspdf) to generate files client-side.
*/

import React, { useState, useEffect } from "react";
import axios from "axios";
import DieselForm from "./DieselForm";
import "./AdminPage.css";
import { FaTable, FaPen, FaUserCircle, FaFileExcel, FaFilePdf, FaPrint } from "react-icons/fa";
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

/**
 * AdminPage
 *
 * Props:
 * - onLogout: function called to log the user out
 * - startAppLoading: optional function to show the global loading overlay
 *
 * Responsibilities:
 * - fetch and display entries
 * - provide quick export options (Excel/PDF/Print)
 * - switch between table and submit form views
 */
const AdminPage = ({ onLogout, startAppLoading }) => {
  const username = localStorage.getItem("username") || "User";
  const firstName = username.includes("@") ? username.split("@")[0] : username.split(" ")[0];

  const [activeView, setActiveView] = useState("table");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (activeView === "table") {
      const fetchEntries = async () => {
        try {
          const response = await axios.get("http://localhost:5000/entries");
          setEntries(response.data);
        } catch (error) {
          console.error("Error fetching entries:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchEntries();
    }
  }, [activeView]);

  // Prefer `daily_date`, fall back to `daily_date_milli` (or other timestamp fields).
  // Treat empty strings / whitespace as missing so we use the fallback timestamp.
  const getRawDate = (entry) => {
    const candidates = [
      entry?.daily_date,
      entry?.daily_date_milli,
      entry?.daily_date_ms,
      entry?.created_at,
    ];
    for (const c of candidates) {
      if (c === undefined || c === null) continue;
      const s = String(c).trim();
      if (s !== "") return c; // return original value (number or string)
    }
    return "";
  };

  // Robust formatter: supports ISO date strings and numeric timestamps (ms or seconds).
  const formatDate = (raw) => {
    if (raw === undefined || raw === null || raw === "") return "";
    let d;
    // if raw is numeric or numeric-string, coerce to number
    if (typeof raw === 'number' || (/^\d+$/.test(String(raw)))) {
      const n = Number(raw);
      // Heuristic: if value is in milliseconds range (>= 1e12) treat as ms,
      // if in seconds range (>= 1e9 and < 1e12) treat as seconds and convert.
      if (n >= 1e12) {
        d = new Date(n);
      } else if (n >= 1e9) {
        d = new Date(n * 1000);
      } else {
        // fallback: treat as ms
        d = new Date(n);
      }
    } else {
      d = new Date(raw);
    }
    if (isNaN(d.getTime())) return "";
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}-${d.getFullYear()}`;
  };

  // Export to Excel
  const exportToExcel = () => {
    // convert entries to rows and ensure date is formatted
    const header = [
      "Date",
      "Vehicle",
      "Diesel ₹",
      "Liters",
      "Meter Reading",
      "KM Consumed",
      "Cash Diesel ₹",
      "Updated By",
      "Updated On",
    ];
    const dataRows = entries.map((entry) => [
      formatDate(getRawDate(entry)),
      entry.vehicle_number,
      entry.diesel_amount,
      entry.diesel_ltr,
      entry.meter_reading,
      entry.km_consume,
      entry.cash_diesel,
      entry.update_by,
      entry.updated_on,
    ]);
    const worksheet = XLSX.utils.aoa_to_sheet([header, ...dataRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Diesel Records");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "diesel-records.xlsx");
  };

  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Diesel Records", 14, 10);
    const tableColumn = [
      "Date", "Vehicle", "Diesel ₹", "Liters", "Meter Reading", "KM Consumed", "Cash Diesel ₹", "Updated By", "Updated On"
    ];
    const tableRows = entries.map(entry => [
      formatDate(getRawDate(entry)),
      entry.vehicle_number,
      entry.diesel_amount,
      entry.diesel_ltr,
      entry.meter_reading,
      entry.km_consume,
      entry.cash_diesel,
      entry.update_by,
      entry.updated_on
    ]);
    doc.autoTable({ head: [tableColumn], body: tableRows, startY: 20 });
    doc.save("diesel-records.pdf");
  };

  // Print Table
  const printTable = () => {
    window.print();
  };

  return (
    <Container maxWidth="lg" className="admin-dashboard">
      {showWelcome && (
        <div className="welcome-popup">Welcome, {firstName} 👋</div>
      )}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container alignItems="center">
          <Grid item>
            <FaUserCircle size={28} color="#1976d2" />
          </Grid>
          <Grid item sx={{ ml: 1 }}>
            <Typography variant="subtitle1">{firstName} (Admin)</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" sx={{ mb: 2 }}>Admin Dashboard</Typography>

      <Grid container spacing={2} sx={{ mb: 2, justifyContent: 'center' }}>
        <Grid item xs={12} sm={8} md={4}>
          <Paper
            className={`admin-card ${activeView === "table" ? "active" : ""}`}
            onClick={() => {
              if (startAppLoading) startAppLoading(800, 'Opening Entries Table...');
              setTimeout(() => setActiveView("table"), 300);
            }}
            sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}
          >
            <FaTable size={32} style={{ marginBottom: 8 }} />
            <Typography variant="h6">View Entries</Typography>
            <Typography variant="body2">See all submitted diesel records</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={8} md={4}>
          <Paper
            className={`admin-card ${activeView === "form" ? "active" : ""}`}
            onClick={() => {
              if (startAppLoading) startAppLoading(800, 'Opening Submit Form...');
              setTimeout(() => setActiveView("form"), 300);
            }}
            sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}
          >
            <FaPen size={32} style={{ marginBottom: 8 }} />
            <Typography variant="h6">Submit Entry</Typography>
            <Typography variant="body2">Fill out a new diesel form</Typography>
          </Paper>
        </Grid>
      </Grid>

      <div className="admin-content">
        {activeView === "form" && <DieselForm onLogout={onLogout} />}
        {activeView === "table" && (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2, justifyContent: 'center', alignItems: 'center' }}>
              <Button
                variant="contained"
                startIcon={<FaFileExcel />}
                onClick={exportToExcel}
                sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: 140 }}
              >
                Excel
              </Button>

              <Button
                variant="contained"
                startIcon={<FaFilePdf />}
                onClick={exportToPDF}
                sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: 140 }}
              >
                PDF
              </Button>

              <Button
                variant="outlined"
                startIcon={<FaPrint />}
                onClick={printTable}
                sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: 140 }}
              >
                Print
              </Button>
            </Stack>

            {loading ? (
              <Typography>Loading entries...</Typography>
            ) : entries.length === 0 ? (
              <Typography>No entries found.</Typography>
            ) : (
              <Paper sx={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Vehicle</th>
                      <th>Diesel ₹</th>
                      <th>Liters</th>
                      <th>Meter Reading</th>
                      <th>KM Consumed</th>
                      <th>Cash Diesel ₹</th>
                      <th>Updated By</th>
                      <th>Updated On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{formatDate(getRawDate(entry))}</td>
                        <td>{entry.vehicle_number}</td>
                        <td>{entry.diesel_amount}</td>
                        <td>{entry.diesel_ltr}</td>
                        <td>{entry.meter_reading}</td>
                        <td>{entry.km_consume}</td>
                        <td>{entry.cash_diesel}</td>
                        <td>{entry.update_by || '—'}</td>
                        <td>{formatDate(entry.updated_on)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Paper>
            )}
          </>
        )}
      </div>

      <Button variant="text" onClick={onLogout} sx={{ mt: 2 }}>Log Out</Button>
    </Container>
  );
};

export default AdminPage;
