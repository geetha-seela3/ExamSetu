
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

function SavedExams({ userId }) {
  const [savedExams, setSavedExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchSavedExams() {
    try {
      setLoading(true);
      setError("");

      const response = await authenticatedFetch(
        `${BASE_URL}/saved-exams/user/${userId}?requestingUserId=${userId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load saved exams");
      }

      const data = await response.json();
      setSavedExams(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (userId) {
      fetchSavedExams();
    } else {
      setLoading(false);
    }
  }, [userId]);

  async function removeSavedExam(examId) {
    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/saved-exams/${userId}/${examId}?requestingUserId=${userId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Unable to remove saved exam");
      }

      setSavedExams((previous) =>
        previous.filter((item) => item.exam.id !== examId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading saved exams...</p>;

  return (
    <div className="saved-exams-page">
      <h1>Saved Exams</h1>
      <p className="profile-subtitle">
        Keep track of government exams you are interested in.
      </p>

      {error && <p className="error-message">{error}</p>}

      {savedExams.length === 0 ? (
        <div className="dashboard-section">
          <h3>No saved exams yet</h3>
          <p>Explore exams and save the ones you are interested in.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {savedExams.map((item) => (
            <div className="exam-card" key={item.id}>
              <h2>{item.exam?.examName}</h2>

              <p>
                <strong>Organization:</strong>{" "}
                {item.exam?.organization || "Not specified"}
              </p>

              <p>
                <strong>Qualification:</strong>{" "}
                {item.exam?.qualification || "Not specified"}
              </p>

              <p>
                <strong>Saved on:</strong>{" "}
                {item.savedAt
                  ? new Date(item.savedAt).toLocaleDateString()
                  : "Not available"}
              </p>

              <button
                className="remove-button"
                onClick={() => removeSavedExam(item.exam.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedExams;

