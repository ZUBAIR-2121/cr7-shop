// ============================================================
//  Login.js  —  src/Pages/Login.js
//  Now connected to real backend API
// ============================================================
 
import { useState } from "react";
import "./Login.css";
 
function Login() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");
  const [loading,  setLoading]  = useState(false);
  const [isRegister, setIsRegister] = useState(false); // toggle login/register
 
  const handleSubmit = async () => {
    setError("");
    setSuccess("");
 
    // ── Frontend validation ──
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
 
    // ── API call ──
    setLoading(true);
    const endpoint = isRegister ? "/api/register" : "/api/login";
 
    try {
      const res  = await fetch(`http://localhost:5000${endpoint}`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
 
      if (!res.ok) {
        setError(data.error || "Something went wrong");
      } else {
        setSuccess(data.message);
 
        // Save token + user info (login only)
        if (!isRegister && data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user",  JSON.stringify(data.user));
        }
      }
    } catch (err) {
      setError("Cannot connect to server. Is backend running?");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="login">
      <h2>{isRegister ? "Register" : "Login"}</h2>
 
      {error   && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
 
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
 
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
      </button>
 
      <a onClick={() => { setIsRegister(!isRegister); setError(""); setSuccess(""); }}
         style={{ cursor: "pointer" }}>
        {isRegister
          ? "Already have an account? Login"
          : "New here? Create an account"}
      </a>
    </div>
  );
}
 
export default Login;