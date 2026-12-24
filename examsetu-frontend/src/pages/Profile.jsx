
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";
import "./Profile.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/profile`;

const emptyProfile = {
  dateOfBirth: "",
  qualification: "",
  engineeringBranch: "",
  graduationYear: "",
  category: "",
  state: "",
  nationality: "",
};

function Profile({ userEmail }) {
  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  // Fetch student profile
  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          `${API_URL}/${encodeURIComponent(userEmail)}`
        );

        if (response.status === 404) {
          setProfile(emptyProfile);
          setOriginalProfile(emptyProfile);
          setHasProfile(false);
          setIsEditing(true);
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load profile");
        }

        const data = await response.json();

        setFullName(data.user?.fullName || "Student");

        const profileData = {
          dateOfBirth: data.dateOfBirth || "",
          qualification: data.qualification || "",
          engineeringBranch: data.engineeringBranch || "",
          graduationYear: data.graduationYear || "",
          category: data.category || "",
          state: data.state || "",
          nationality: data.nationality || "",
        };

        setProfile(profileData);
        setOriginalProfile(profileData);
        setHasProfile(true);
        setIsEditing(false);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (userEmail) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [userEmail]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authenticatedFetch(
        `${API_URL}/${encodeURIComponent(userEmail)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...profile,
            graduationYear: profile.graduationYear
              ? Number(profile.graduationYear)
              : null,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          (await response.text()) || "Unable to save profile"
        );
      }

      setOriginalProfile(profile);
      setHasProfile(true);
      setIsEditing(false);
      setMessage("Profile saved successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing and restore original information
  const handleCancel = () => {
    setProfile(originalProfile);
    setIsEditing(false);
    setError("");
    setMessage("");
  };

  // Calculate profile completion
  const profileFields = Object.values(profile);
  const completedFields = profileFields.filter(
    (value) => String(value).trim() !== ""
  ).length;

  const completionPercentage = Math.round(
    (completedFields / profileFields.length) * 100
  );

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!userEmail) {
    return <p>Please log in to view your profile.</p>;
  }

  return (
    <div className="student-profile-page">

      {/* Page Header */}
      <div className="student-profile-header">
        <div>
          <span className="profile-eyebrow">STUDENT ACCOUNT</span>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and educational details.
          </p>
        </div>

        <div className="profile-header-icon">👤</div>
      </div>

      {/* Success and Error Messages */}
      {message && (
        <div className="profile-notice success">
          <span>✓</span>
          {message}
        </div>
      )}

      {error && (
        <div className="profile-notice error">
          <span>!</span>
          {error}
        </div>
      )}

      {/* Profile Banner */}
      <section className="profile-banner">

        <div className="profile-banner-main">
          <div className="profile-avatar">
            {fullName
              ? fullName.trim().charAt(0).toUpperCase()
              : "S"}
          </div>

          <div className="profile-identity">
            <span className="profile-student-label">
              STUDENT PROFILE
            </span>

            <h2>{fullName || "Student"}</h2>

            <p>{userEmail}</p>

            <span className="profile-account-badge">
              <span className="profile-online-dot" />
              {hasProfile ? "Profile Active" : "Complete Your Profile"}
            </span>
          </div>
        </div>

        {!isEditing && hasProfile && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={() => {
              setIsEditing(true);
              setMessage("");
              setError("");
            }}
          >
            ✎ Edit Profile
          </button>
        )}
      </section>

      {/* Profile Completion */}
      <section className="profile-completion-card">
        <div className="profile-completion-heading">
          <div>
            <h3>Profile Completion</h3>
            <p>Keep your details updated for accurate exam eligibility.</p>
          </div>

          <strong>{completionPercentage}%</strong>
        </div>

        <div className="profile-completion-track">
          <div
            className="profile-completion-fill"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <p className="profile-completion-footer">
          {completedFields} of {profileFields.length} profile fields completed
        </p>
      </section>

      {/* Edit Profile Form */}
      {isEditing ? (

        <form onSubmit={handleSave} className="profile-form">

          <div className="profile-form-header">
            <div>
              <h2>
                {hasProfile ? "Edit Your Information" : "Complete Your Profile"}
              </h2>
              <p>
                Enter your details to get accurate government exam eligibility results.
              </p>
            </div>
          </div>

          {/* Personal Information */}
          <section className="profile-form-section">

            <div className="profile-form-section-heading">
              <div className="profile-section-icon">👤</div>
              <div>
                <h3>Personal Information</h3>
                <p>Your basic personal details.</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={profile.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>Category</label>
                <select
                  name="category"
                  value={profile.category}
                  onChange={handleChange}
                >
                  <option value="">Select Category</option>
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>

              <div className="profile-field">
                <label>State</label>
                <input
                  name="state"
                  value={profile.state}
                  onChange={handleChange}
                  placeholder="Example: Andhra Pradesh"
                />
              </div>

              <div className="profile-field">
                <label>Nationality</label>
                <input
                  name="nationality"
                  value={profile.nationality}
                  onChange={handleChange}
                  placeholder="Example: Indian"
                />
              </div>

            </div>
          </section>

          {/* Educational Information */}
          <section className="profile-form-section">

            <div className="profile-form-section-heading">
              <div className="profile-section-icon">🎓</div>
              <div>
                <h3>Educational Information</h3>
                <p>Your qualification and academic details.</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Qualification</label>
                <input
                  name="qualification"
                  value={profile.qualification}
                  onChange={handleChange}
                  placeholder="Example: B.Tech"
                />
              </div>

              <div className="profile-field">
                <label>Engineering Branch</label>
                <input
                  name="engineeringBranch"
                  value={profile.engineeringBranch}
                  onChange={handleChange}
                  placeholder="Example: CSE"
                />
              </div>

              <div className="profile-field">
                <label>Graduation Year</label>
                <input
                  type="number"
                  name="graduationYear"
                  value={profile.graduationYear}
                  onChange={handleChange}
                  placeholder="Example: 2027"
                  min="1900"
                  max="2100"
                />
              </div>

            </div>
          </section>

          {/* Form Actions */}
          <div className="profile-form-actions">

            {hasProfile && (
              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "✓ Save Profile"}
            </button>

          </div>

        </form>

      ) : (

        <>
          {/* Personal Information Display */}
          <section className="profile-information-card">

            <div className="profile-information-heading">
              <div className="profile-section-icon">👤</div>
              <div>
                <h3>Personal Information</h3>
                <p>Your personal details.</p>
              </div>
            </div>

            <div className="profile-information-grid">

              <div className="profile-information-item">
                <span>Date of Birth</span>
                <strong>{profile.dateOfBirth || "Not provided"}</strong>
              </div>

              <div className="profile-information-item">
                <span>Category</span>
                <strong>{profile.category || "Not provided"}</strong>
              </div>

              <div className="profile-information-item">
                <span>State</span>
                <strong>{profile.state || "Not provided"}</strong>
              </div>

              <div className="profile-information-item">
                <span>Nationality</span>
                <strong>{profile.nationality || "Not provided"}</strong>
              </div>

            </div>
          </section>

          {/* Educational Information Display */}
          <section className="profile-information-card">

            <div className="profile-information-heading">
              <div className="profile-section-icon">🎓</div>
              <div>
                <h3>Educational Information</h3>
                <p>Your academic background.</p>
              </div>
            </div>

            <div className="profile-information-grid">

              <div className="profile-information-item">
                <span>Qualification</span>
                <strong>{profile.qualification || "Not provided"}</strong>
              </div>

              <div className="profile-information-item">
                <span>Engineering Branch</span>
                <strong>{profile.engineeringBranch || "Not provided"}</strong>
              </div>

              <div className="profile-information-item">
                <span>Graduation Year</span>
                <strong>{profile.graduationYear || "Not provided"}</strong>
              </div>

            </div>
          </section>

          {/* Account Information */}
          <section className="profile-information-card">

            <div className="profile-information-heading">
              <div className="profile-section-icon">🔐</div>
              <div>
                <h3>Account Information</h3>
                <p>Your registered account details.</p>
              </div>
            </div>

            <div className="profile-information-grid">

              <div className="profile-information-item">
                <span>Full Name</span>
                <strong>{fullName || "Student"}</strong>
              </div>

              <div className="profile-information-item">
                <span>Email Address</span>
                <strong>{userEmail}</strong>
              </div>

            </div>
          </section>

          <button
            type="button"
            className="profile-edit-bottom-button"
            onClick={() => {
              setIsEditing(true);
              setMessage("");
              setError("");
            }}
          >
            ✎ Edit Profile
          </button>

        </>
      )}

    </div>
  );
}

export default Profile;

