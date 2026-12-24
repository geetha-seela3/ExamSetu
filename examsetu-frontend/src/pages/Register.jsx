
import { useState } from "react";
import { registerUser } from "../services/authservice";
import "./Auth.css";

function Register({ onNavigateToLogin }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    dateOfBirth: "",
    qualification: "",
    engineeringBranch: "",
    graduationYear: "",
    category: "",
    state: "",
    nationality: "Indian"
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...userData } = formData;

      const result = await registerUser({
        ...userData,
        graduationYear: Number(userData.graduationYear)
      });

      setMessage(result);

      setFormData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        dateOfBirth: "",
        qualification: "",
        engineeringBranch: "",
        graduationYear: "",
        category: "",
        state: "",
        nationality: "Indian"
      });
    } catch (err) {
      setError(err.message || "Registration failed. User already exists. Please login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleRegister}>
        <h1>Create Account</h1>
        <p>Join ExamSetu and start your preparation.</p>

        {message && <p className="auth-success">{message}</p>}
        {error && <p className="auth-error">{error}</p>}

        <h3>Account Details</h3>

        <label>Full Name</label>
        <input
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Create a password"
          minLength="6"
          required
        />

        <label>Confirm Password</label>
        <input
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm your password"
          required
        />

        <h3>Personal Information</h3>

        <label>Date of Birth</label>
        <input
          type="date"
          name="dateOfBirth"
          value={formData.dateOfBirth}
          onChange={handleChange}
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          <option value="General">General</option>
          <option value="OBC">OBC</option>
          <option value="SC">SC</option>
          <option value="ST">ST</option>
          <option value="EWS">EWS</option>
        </select>

        <label>State</label>
        <input
          type="text"
          name="state"
          value={formData.state}
          onChange={handleChange}
          placeholder="Enter your state"
          required
        />

        <label>Nationality</label>
        <input
          type="text"
          name="nationality"
          value={formData.nationality}
          onChange={handleChange}
          required
        />

        <h3>Educational Information</h3>

        <label>Qualification</label>
        <select
          name="qualification"
          value={formData.qualification}
          onChange={handleChange}
          required
        >
          <option value="">Select Qualification</option>
          <option value="B.Tech">B.Tech</option>
          <option value="B.E.">B.E.</option>
          <option value="Diploma">Diploma</option>
          <option value="Other">Other</option>
        </select>

        <label>Engineering Branch</label>
        <select
          name="engineeringBranch"
          value={formData.engineeringBranch}
          onChange={handleChange}
          required
        >
          <option value="">Select Branch</option>
          <option value="CSE">Computer Science (CSE)</option>
          <option value="ECE">Electronics (ECE)</option>
          <option value="EEE">Electrical (EEE)</option>
          <option value="Mechanical">Mechanical</option>
          <option value="Civil">Civil</option>
          <option value="Other">Other</option>
        </select>

        <label>Graduation Year</label>
        <input
          type="number"
          name="graduationYear"
          value={formData.graduationYear}
          onChange={handleChange}
          placeholder="Example: 2027"
          min="2000"
          max="2100"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>

        <p>
          Already have an account?{" "}
          <span onClick={onNavigateToLogin}>
            Login here
          </span>
        </p>
      </form>
    </div>
  );
}

export default Register;
