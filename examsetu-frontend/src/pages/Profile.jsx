
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/profile";

const emptyProfile = {
  dateOfBirth: "",
  qualification: "",
  engineeringBranch: "",
  graduationYear: "",
  category: "",
  state: "",
  nationality: ""
};

function Profile({ userEmail }) {
  const [profile, setProfile] = useState(emptyProfile);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/${encodeURIComponent(userEmail)}`
        );

        if (response.status === 404) {
          setProfile(emptyProfile);
          setHasProfile(false);
          setIsEditing(true);
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load profile");
        }

        const data = await response.json();

        setFullName(data.user?.fullName || "Student");

        setProfile({
          dateOfBirth: data.dateOfBirth || "",
          qualification: data.qualification || "",
          engineeringBranch: data.engineeringBranch || "",
          graduationYear: data.graduationYear || "",
          category: data.category || "",
          state: data.state || "",
          nationality: data.nationality || ""
        });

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
    }
  }, [userEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(userEmail)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...profile,
            graduationYear: profile.graduationYear
              ? Number(profile.graduationYear)
              : null
          })
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setHasProfile(true);
      setIsEditing(false);
      setMessage("Profile saved successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="profile-page">

      <h1>My Profile</h1>

      <p className="profile-subtitle">
        Manage your personal and educational information.
      </p>

      {error && <p className="error-message">{error}</p>}

      {message && (
        <p style={{ color: "green" }}>{message}</p>
      )}

      {isEditing ? (

        <form onSubmit={handleSave} className="profile-details">

          <h3>
            {hasProfile ? "Edit Profile" : "Complete Your Profile"}
          </h3>

          <label>Date of Birth</label>
          <input
            type="date"
            name="dateOfBirth"
            value={profile.dateOfBirth}
            onChange={handleChange}
          />

          <label>Qualification</label>
          <input
            name="qualification"
            value={profile.qualification}
            onChange={handleChange}
            placeholder="Example: B.Tech"
          />

          <label>Engineering Branch</label>
          <input
            name="engineeringBranch"
            value={profile.engineeringBranch}
            onChange={handleChange}
            placeholder="Example: CSE"
          />

          <label>Graduation Year</label>
          <input
            type="number"
            name="graduationYear"
            value={profile.graduationYear}
            onChange={handleChange}
            placeholder="Example: 2027"
          />

          <label>Category</label>
          <input
            name="category"
            value={profile.category}
            onChange={handleChange}
            placeholder="Example: General"
          />

          <label>State</label>
          <input
            name="state"
            value={profile.state}
            onChange={handleChange}
            placeholder="Enter state"
          />

          <label>Nationality</label>
          <input
            name="nationality"
            value={profile.nationality}
            onChange={handleChange}
            placeholder="Example: Indian"
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>

          {hasProfile && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          )}

        </form>

      ) : (

        <>
          <div className="profile-card">

            <div className="profile-avatar">👤</div>

            <h2>{fullName || "Student"}</h2>

            <p>{userEmail}</p>

          </div>

          <div className="profile-details">

            <h3>Personal Information</h3>

            <p>Date of Birth: {profile.dateOfBirth || "Not provided"}</p>

            <p>Category: {profile.category || "Not provided"}</p>

            <p>State: {profile.state || "Not provided"}</p>

            <p>Nationality: {profile.nationality || "Not provided"}</p>

          </div>

          <div className="profile-details">

            <h3>Educational Information</h3>

            <p>Qualification: {profile.qualification || "Not provided"}</p>

            <p>
              Engineering Branch: {profile.engineeringBranch || "Not provided"}
            </p>

            <p>
              Graduation Year: {profile.graduationYear || "Not provided"}
            </p>

          </div>

          <button onClick={() => setIsEditing(true)}>
            Edit Profile
          </button>

        </>

      )}

    </div>
  );
}

export default Profile;
