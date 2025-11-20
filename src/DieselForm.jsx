/*
  DieselForm.jsx
  ----------------
  Form component for submitting daily diesel consumption entries.
  - Uses Material UI TextField/Button components for accessibility and consistency.
  - Disables inputs while submitting and shows a loading spinner.

  Author: Project Maintainer
  Notes: Kept intentionally simple and well-documented to make the code easy to maintain.
*/

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./DieselForm.css";
import { FaSignOutAlt } from "react-icons/fa";
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

/**
 * DieselForm component
 *
 * Props:
 * - onLogout: function to call when the user clicks the logout icon
 *
 * Behavior:
 * - Manages local form state for diesel consumption fields
 * - Shows a confirmation popup before submitting
 * - Disables the form and displays a loading indicator while submitting
 */
const DieselForm = ({ onLogout }) => {
  const [formData, setFormData] = useState({
    daily_date: "",
    daily_date_milli: "",
    vehicle_number: "",
    location: "",
    diesel_amount: "",
    diesel_ltr: "",
    meter_reading: "",
    repair_amt: "",
    km_consume: "",
    cash_diesel: "",
    repair_details: "",
    updated_on: "",
    update_by: "",
  });

  const [showPopup, setShowPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // On mount, set the updated_on and update_by defaults
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const username = localStorage.getItem("username") || "Unknown";
    setFormData((prev) => ({
      ...prev,
      updated_on: today,
      update_by: username,
    }));
  }, []);

  /**
   * handleChange
   * Generic onChange handler for all input fields.
   * Updates local form state.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /**
   * handleSubmit
   * Called when the user presses the Submit button.
   * Only shows confirmation popup — actual submit is performed in confirmSubmit.
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    setShowPopup(true);
  };

  /**
   * confirmSubmit
   * Performs the POST to the backend and enforces UI loading state.
   * The function will reset the form on success and display an alert on failure.
   */
  const confirmSubmit = async () => {
    setIsLoading(true);
    const minDelay = new Promise((res) => setTimeout(res, 3000)); // ensure minimal visible loading
    try {
      const responsePromise = axios.post("http://localhost:5000/submit", formData);
      const [response] = await Promise.all([responsePromise, minDelay]);
      // Successful submit: hide popup and clear the editable fields
      setShowPopup(false);
      setFormData((prev) => ({
        ...prev,
        daily_date: "",
        daily_date_milli: "",
        vehicle_number: "",
        location: "",
        diesel_amount: "",
        diesel_ltr: "",
        meter_reading: "",
        repair_amt: "",
        km_consume: "",
        cash_diesel: "",
        repair_details: "",
      }));
    } catch (error) {
      // Ensure the loading indicator remains visible until minDelay has elapsed
      try { await minDelay; } catch (e) { /* ignore */ }
      console.error("Error submitting form:", error);
      alert("Submission failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => setShowPopup(false);

  return (
    <Container className="diesel-form-container" maxWidth="md">
      {/* Loading overlay shown during async submit */}
      {isLoading && (
        <div className="loading-overlay" aria-hidden>
          <CircularProgress size={56} thickness={5} aria-label="Submitting" />
        </div>
      )}

      <IconButton
        aria-label="logout"
        onClick={onLogout}
        title="Log out"
        sx={{ float: 'right', mt: 1 }}
      >
        <FaSignOutAlt />
      </IconButton>

      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        Daily Diesel Consumption
      </Typography>

      <form onSubmit={handleSubmit}>
        <Stack spacing={2} direction="column" alignItems="stretch" sx={{ width: '100%' }}>
          <TextField
            sx={{ width: '100%' }}
            label="Date"
            type="date"
            name="daily_date_milli"
            value={formData.daily_date_milli}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Vehicle Number"
            name="vehicle_number"
            value={formData.vehicle_number}
            onChange={handleChange}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Diesel Amount ₹"
            name="diesel_amount"
            type="number"
            inputProps={{ step: '0.01' }}
            value={formData.diesel_amount}
            onChange={handleChange}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Diesel Liters"
            name="diesel_ltr"
            type="number"
            inputProps={{ step: '0.01' }}
            value={formData.diesel_ltr}
            onChange={handleChange}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Meter Reading"
            name="meter_reading"
            type="number"
            inputProps={{ step: '0.01' }}
            value={formData.meter_reading}
            onChange={handleChange}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="KM Consumed"
            name="km_consume"
            type="number"
            inputProps={{ step: '0.01' }}
            value={formData.km_consume}
            onChange={handleChange}
            required
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Cash Diesel ₹"
            name="cash_diesel"
            type="number"
            inputProps={{ step: '0.01' }}
            value={formData.cash_diesel}
            onChange={handleChange}
            fullWidth
            disabled={isLoading}
          />

          <TextField
            sx={{ width: '100%' }}
            label="Updated On"
            name="updated_on"
            type="date"
            value={formData.updated_on}
            InputLabelProps={{ shrink: true }}
            readOnly
            fullWidth
          />

          <TextField
            sx={{ width: '100%' }}
            label="Updated By"
            name="update_by"
            value={formData.update_by}
            readOnly
            fullWidth
          />

          <Button sx={{ width: '100%', position: 'relative' }} type="submit" variant="contained" color="primary" fullWidth disabled={isLoading}>
            {isLoading ? (
              <>
                <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} /> Submitting...
              </>
            ) : (
              'Submit'
            )}
          </Button>
        </Stack>
      </form>

      {showPopup && (
        <div className="popup-overlay" role="dialog" aria-modal>
          <div className="popup-box">
            <h3>Confirm Your Entry</h3>
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: 12 }}>
                <CircularProgress />
                <p style={{ marginTop: 8 }}>Submitting data, please wait...</p>
              </div>
            ) : (
              <>
                <div id="popupContent">
                  {Object.entries(formData).map(([key, value]) => (
                    <p key={key}>
                      <strong>
                        {key
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                        :
                      </strong>{" "}
                      {value}
                    </p>
                  ))}
                </div>
                <div className="popup-buttons">
                  <button onClick={closePopup}>Cancel</button>
                  <button type="button" onClick={confirmSubmit} disabled={isLoading}>
                    {isLoading ? 'Working...' : 'Confirm'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Container>
  );
};

export default DieselForm;
