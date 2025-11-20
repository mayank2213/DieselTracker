/*
  LoginPage.jsx
  ----------------
  Login screen component. Uses Material UI form controls and a small
  password visibility toggle. Performs authentication against the
  backend and calls the provided `onLogin` callback on success.

  Notes:
  - Inputs are controlled components for predictable state management.
  - The component stores username in localStorage on successful login.
*/

import React, { useState } from "react";
import axios from "axios";
import "./LoginPage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

/**
 * LoginPage
 *
 * Props:
 *  - onLogin(role: string): callback invoked after a successful login
 *
 * Notes:
 *  - keeps UI simple and accessible
 */
const LoginPage = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // update controlled inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  };

  /**
   * handleSubmit
   * Send credentials to the backend and call `onLogin` if allowed.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await axios.post("http://localhost:5000/login", credentials);
      const data = response.data;

      if (data.status === true) {
        localStorage.setItem("userRole", data.role);
        localStorage.setItem("username", credentials.username);
        onLogin(data.role);
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Server error. Please try again.");
    }
  };

  return (
    <Container maxWidth={isMobile ? "xs" : "sm"}>
      <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
        <div style={{ textAlign: "center" }}>
          <img src="/logo192.png" alt="Logo" style={{ maxWidth: 120 }} />
        </div>
        <Typography variant="h5" component="h2" sx={{ mt: 1, mb: 2, textAlign: "center" }}>
          Login
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            label="Username"
            name="username"
            id="username"
            value={credentials.username}
            onChange={handleChange}
            required
            fullWidth
            sx={{ mb: 2 }}
          />

          <TextField
            label="Password"
            name="password"
            id="password"
            type={showPassword ? "text" : "password"}
            value={credentials.password}
            onChange={handleChange}
            required
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((p) => !p)} edge="end">
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

          <Button type="submit" variant="contained" color="primary" fullWidth>
            Login
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default LoginPage;
