
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";
import "./Home.css";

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

// Check whether the application deadline has passed
function isNotificationCurrent(notification) {
  if (!notification.applicationEndDate) return true;

  const parts = notification.applicationEndDate.split("-").map(Number);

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

// Notification status styling
function getStatusClass(status) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
    case "OPEN":
      return "home-status-active";

    case "UPCOMING":
      return "home-status-upcoming";

    default:
      return "home-status-default";
  }
}

function Home() {
  const [exams, setExams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [examResponse, notificationResponse] = await Promise.all([
          authenticatedFetch(`${BASE_URL}/exams`),
          authenticatedFetch(`${BASE_URL}/notifications`),
        ]);

        if (!examResponse.ok) {
          throw new Error("Exam API failed: " + examResponse.status);
        }

        if (!notificationResponse.ok) {
          throw new Error(
            "Notification API failed: " + notificationResponse.status
          );
        }

        const examData = await examResponse.json();
        const notificationData = await notificationResponse.json();

        setExams(examData);
        setNotifications(notificationData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  // Exclude expired notifications
  const currentNotifications = notifications.filter(
    isNotificationCurrent
  );

  const activeNotifications = currentNotifications.filter(
    (notification) =>
      ["ACTIVE", "OPEN"].includes(
        notification.status?.toUpperCase()
      )
  );

  const upcomingNotifications = currentNotifications.filter(
    (notification) =>
      notification.status?.toUpperCase() === "UPCOMING"
  );

  if (loading) {
    return (
      <div className="home-loading">
        <div className="home-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="home-page">

      {/* Welcome Banner */}
      <section className="home-welcome">
        <div className="home-welcome-content">
          <span className="home-welcome-label">
            YOUR GOVERNMENT EXAM COMPANION
          </span>

          <h1>Welcome to ExamSetu! 👋</h1>

          <p>
            Your journey towards a government career starts here.
            Explore opportunities, track applications and stay prepared.
          </p>

          <div className="home-welcome-tag">
            <span>🎯</span>
            Your goals. Your preparation. Your success.
          </div>
        </div>

        <div className="home-welcome-illustration">
          <div className="home-illustration-circle">📚</div>
          <span className="home-floating-icon icon-one">🎓</span>
          <span className="home-floating-icon icon-two">✏️</span>
          <span className="home-floating-icon icon-three">⭐</span>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="home-error">
          <span>!</span>
          {error}
        </div>
      )}

      {!error && (
        <>
          {/* Dashboard Statistics */}
          <section className="home-statistics">

            <div className="home-stat-card">
              <div className="home-stat-icon exams-icon">🔍</div>

              <div>
                <p>Total Exams</p>
                <h2>{exams.length}</h2>
                <span>Available examinations</span>
              </div>
            </div>

            <div className="home-stat-card">
              <div className="home-stat-icon notifications-icon">🔔</div>

              <div>
                <p>Current Notifications</p>
                <h2>{currentNotifications.length}</h2>
                <span>Non-expired notifications</span>
              </div>
            </div>

            <div className="home-stat-card">
              <div className="home-stat-icon active-icon">📢</div>

              <div>
                <p>Active Notifications</p>
                <h2>{activeNotifications.length}</h2>
                <span>Applications open</span>
              </div>
            </div>

            <div className="home-stat-card">
              <div className="home-stat-icon upcoming-icon">📅</div>

              <div>
                <p>Upcoming Notifications</p>
                <h2>{upcomingNotifications.length}</h2>
                <span>Coming opportunities</span>
              </div>
            </div>

          </section>

          {/* Notifications */}
          <section className="home-notifications-section">

            <div className="home-section-header">
              <div>
                <span className="home-section-label">
                  STAY UPDATED
                </span>

                <h2>Exam Notifications</h2>

                <p>
                  Keep track of active and upcoming government examinations.
                </p>
              </div>

              <div className="home-section-icon">🔔</div>
            </div>

            {currentNotifications.length === 0 ? (
              <div className="home-empty-state">
                <span>📭</span>
                <h3>No current notifications</h3>
                <p>Check again later for new examination updates.</p>
              </div>
            ) : (
              <div className="home-notification-grid">

                {currentNotifications.map((notification) => {
                  const officialUrl = safeExternalUrl(
                    notification.exam?.officialWebsite ||
                    notification.exam?.notificationLink
                  );

                  const applicationUrl = safeExternalUrl(
                    notification.applicationLink
                  );

                  const showApplicationLink =
                    applicationUrl && applicationUrl !== officialUrl;

                  return (
                    <article
                      className="home-notification-card"
                      key={notification.id}
                    >
                      <div className="home-notification-top">
                        <div className="home-notification-icon">
                          📄
                        </div>

                        <span
                          className={`home-status-badge ${getStatusClass(
                            notification.status
                          )}`}
                        >
                          {notification.status || "Not specified"}
                        </span>
                      </div>

                      <h3>{notification.notificationTitle}</h3>

                      <p className="home-notification-exam">
                        {notification.exam?.examName || "Government Exam"}
                      </p>

                      <div className="home-notification-deadline">
                        <span>📅</span>

                        <div>
                          <small>Application Deadline</small>
                          <strong>
                            {formatDate(notification.applicationEndDate)}
                          </strong>
                        </div>
                      </div>

                      {/* Official Website and Application Links */}
                      {(officialUrl || showApplicationLink) && (
                        <div className="home-notification-actions">

                          {officialUrl && (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="home-link-button home-official-link"
                            >
                              <span>🌐</span>
                              Official Website
                              <span>↗</span>
                            </a>
                          )}

                          {showApplicationLink && (
                            <a
                              href={applicationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="home-link-button"
                            >
                              <span>📝</span>
                              Apply Online
                              <span>↗</span>
                            </a>
                          )}

                        </div>
                      )}
                    </article>
                  );
                })}

              </div>
            )}
          </section>

          {/* Preparation Section */}
          <section className="home-preparation-banner">

            <div className="home-preparation-icon">📚</div>

            <div className="home-preparation-content">
              <span className="home-section-label">
                KEEP MOVING FORWARD
              </span>

              <h2>Continue Your Preparation</h2>

              <p>
                Track your syllabus, mark completed topics and monitor
                your preparation progress subject by subject.
              </p>

              <div className="home-preparation-tip">
                💡 Stay consistent. Complete one topic at a time!
              </div>
            </div>

            <div className="home-preparation-decoration">🎯</div>

          </section>
        </>
      )}
    </div>
  );
}

export default Home;

