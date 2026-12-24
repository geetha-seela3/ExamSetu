
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";
import "./ExploreExams.css";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

// Validate external URLs
function safeExternalUrl(value) {
  if (!value) return "";

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

// Check whether notification deadline has passed
function isNotificationCurrent(notification) {
  if (!notification.applicationEndDate) return true;

  const parts = notification.applicationEndDate
    .split("-")
    .map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return true;
  }

  const [year, month, day] = parts;
  const deadline = new Date(year, month - 1, day);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return deadline >= today;
}

// Format date
function formatDate(dateValue) {
  if (!dateValue) return "Not announced";

  const parts = String(dateValue).split("-").map(Number);

  if (parts.length === 3 && parts.every(Number.isFinite)) {
    const [year, month, day] = parts;

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return dateValue;
}

function ExploreExams({ userId }) {
  const [exams, setExams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [savedExamIds, setSavedExamIds] = useState(new Set());
  const [savingExamIds, setSavingExamIds] = useState(new Set());

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch exams, notifications and saved exams
  useEffect(() => {
    let cancelled = false;

    async function fetchExams() {
      try {
        setLoading(true);
        setError("");

        const [examResponse, notificationResponse] = await Promise.all([
          authenticatedFetch(`${BASE_URL}/exams`),
          authenticatedFetch(`${BASE_URL}/notifications`),
        ]);

        if (!examResponse.ok) {
          throw new Error("Failed to fetch exams");
        }

        const examData = await examResponse.json();

        const notificationData = notificationResponse.ok
          ? await notificationResponse.json()
          : [];

        let savedIds = new Set();

        if (userId) {
          const savedResponse = await authenticatedFetch(
            `${BASE_URL}/saved-exams/user/${userId}?requestingUserId=${userId}`
          );

          if (!savedResponse.ok) {
            throw new Error("Unable to check saved exam status");
          }

          const savedData = await savedResponse.json();

          savedIds = new Set(
            savedData
              .map((item) => item.exam?.id)
              .filter((id) => id != null)
              .map((id) => String(id))
          );
        }

        if (!cancelled) {
          setExams(examData);
          setNotifications(notificationData);
          setSavedExamIds(savedIds);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchExams();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Save an exam
  async function saveExam(examId) {
    setMessage("");
    setError("");

    if (!userId) {
      setError("Please log in to save exams.");
      return;
    }

    const examKey = String(examId);

    if (
      savedExamIds.has(examKey) ||
      savingExamIds.has(examKey)
    ) {
      return;
    }

    try {
      setSavingExamIds((previous) => {
        const updated = new Set(previous);
        updated.add(examKey);
        return updated;
      });

      const response = await authenticatedFetch(
        `${BASE_URL}/saved-exams/${userId}/${examId}?requestingUserId=${userId}`,
        {
          method: "POST",
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || "Unable to save exam");
      }

      setSavedExamIds((previous) => {
        const updated = new Set(previous);
        updated.add(examKey);
        return updated;
      });

      setMessage("Exam saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingExamIds((previous) => {
        const updated = new Set(previous);
        updated.delete(examKey);
        return updated;
      });
    }
  }

  // Search exams
  const filteredExams = exams.filter(
    (exam) =>
      exam.examName?.toLowerCase().includes(search.toLowerCase()) ||
      exam.organization?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <p>Loading exams...</p>;
  }

  return (
    <div className="explore-page">
      <h1>Explore Government Exams</h1>

      <p className="profile-subtitle">
        Discover government examinations and find opportunities.
      </p>

      {/* Search */}
      <input
        type="text"
        className="search-input"
        placeholder="Search exams or organizations..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {message && <p>{message}</p>}

      {error && <p className="error-message">{error}</p>}

      {/* Exam Cards */}
      <div className="exam-grid">
        {filteredExams.map((exam) => {
          const examKey = String(exam.id);

          const isSaved = savedExamIds.has(examKey);
          const isSaving = savingExamIds.has(examKey);

          // Get only non-expired notifications for this exam
          const examNotifications = notifications.filter(
            (notification) =>
              String(
                notification.exam?.id ??
                notification.examId
              ) === examKey &&
              isNotificationCurrent(notification)
          );

          // Official website
          const officialUrl = safeExternalUrl(
            exam.officialWebsite || exam.notificationLink
          );

          return (
            <div className="exam-card" key={exam.id}>
              <h2>{exam.examName}</h2>

              <p>
                <strong>Organization:</strong>{" "}
                {exam.organization || "Not specified"}
              </p>

              <p>
                <strong>Qualification:</strong>{" "}
                {exam.qualification || "Not specified"}
              </p>

              <p>
                <strong>Eligible Branches:</strong>{" "}
                {exam.eligibleBranches || "Not specified"}
              </p>

              <p>
                <strong>Age Limit:</strong>{" "}
                {exam.minimumAge ?? "No minimum"} -{" "}
                {exam.maximumAge ?? "No maximum"}
              </p>

              <p>
                <strong>Category:</strong>{" "}
                {exam.category?.name || "Not specified"}
              </p>

              {/* Official Website */}
              {officialUrl && (
                <div className="explore-link-section">
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="explore-link-button official-link"
                  >
                    🌐 Visit Official Website ↗
                  </a>
                </div>
              )}

              {/* Current Notifications */}
              {examNotifications.length > 0 && (
                <div className="explore-notification-section">
                  <h4>Notifications and Links</h4>

                  {examNotifications.map((notification) => {
                    const applicationUrl = safeExternalUrl(
                      notification.applicationLink
                    );

                    return (
                      <div
                        className="explore-notification-links"
                        key={notification.id}
                      >
                        <p>{notification.notificationTitle}</p>

                        <small>
                          Application Deadline:{" "}
                          {formatDate(notification.applicationEndDate)}
                        </small>

                        {applicationUrl && (
                          <a
                            href={applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="explore-small-link"
                          >
                            📝 Apply Online ↗
                          </a>
                        )}

                        {!applicationUrl && (
                          <span className="explore-no-link">
                            Application link not available
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Save Exam */}
              <button
                className="save-button"
                onClick={() => saveExam(exam.id)}
                disabled={isSaved || isSaving}
              >
                {isSaved
                  ? "✓ Saved"
                  : isSaving
                  ? "Saving..."
                  : "🔖 Save Exam"}
              </button>
            </div>
          );
        })}
      </div>

      {filteredExams.length === 0 && (
        <p>No matching exams found.</p>
      )}
    </div>
  );
}

export default ExploreExams;

