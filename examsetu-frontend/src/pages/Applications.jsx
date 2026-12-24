
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";
import "./Applications.css";

const BASE_URL = import.meta.env.VITE_API_URL;

function isNotificationActive(notification) {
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

function formatDate(dateValue) {
  if (!dateValue) return "Not entered";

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

function getStatusClass(status) {
  switch (status?.toUpperCase()) {
    case "APPLIED":
      return "status-applied";
    case "IN_PROGRESS":
      return "status-progress";
    case "NOT_APPLIED":
      return "status-not-applied";
    default:
      return "status-default";
  }
}

function Applications({ userId }) {
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationId, setNotificationId] = useState("");
  const [examDate, setExamDate] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("APPLIED");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch applications and active notifications
  const fetchData = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
        setNotice("");
      }

      const [appResponse, notificationResponse] = await Promise.all([
        authenticatedFetch(
          `${BASE_URL}/api/applications/user/${userId}`
        ),
        authenticatedFetch(`${BASE_URL}/api/notifications`),
      ]);

      if (!appResponse.ok || !notificationResponse.ok) {
        throw new Error("Failed to fetch application data");
      }

      const applicationData = await appResponse.json();
      const notificationData = await notificationResponse.json();

      const activeNotifications = notificationData.filter(
        isNotificationActive
      );

      setNotifications(activeNotifications);

      const activeNotificationIds = new Set(
        activeNotifications.map((item) => String(item.id))
      );

      // Hide expired notification applications without deleting records
      const activeApplications = applicationData.filter((application) => {
        const linkedNotificationId =
          application.notification?.id ?? application.notificationId;

        if (linkedNotificationId == null) return true;

        return activeNotificationIds.has(String(linkedNotificationId));
      });

      setApplications(activeApplications);
      return true;
    } catch (error) {
      setNotice(error.message);
      setNoticeType("error");
      return false;
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (userId) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [userId]);

  // Add a new application
  const handleSubmit = async (e) => {
    e.preventDefault();

    setNotice("");
    setSubmitting(true);

    if (!notificationId || !examDate) {
      setNotice("Please select a notification and enter your exam date.");
      setNoticeType("error");
      setSubmitting(false);
      return;
    }

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/api/applications/${notificationId}/user/${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            applicationStatus,
            examDate,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add application");
      }

      setNotificationId("");
      setExamDate("");
      setApplicationStatus("APPLIED");

      const refreshed = await fetchData(false);

      if (refreshed) {
        setNotice("Application added successfully!");
        setNoticeType("success");
      }
    } catch (error) {
      setNotice(error.message);
      setNoticeType("error");
    } finally {
      setSubmitting(false);
    }
  };

  // Update application status
  const handleStatusUpdate = async (applicationId, newStatus) => {
    setNotice("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/api/applications/${applicationId}/user/${userId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            applicationStatus: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update application status");
      }

      const refreshed = await fetchData(false);

      if (refreshed) {
        setNotice("Application status updated successfully!");
        setNoticeType("success");
      }
    } catch (error) {
      setNotice(error.message);
      setNoticeType("error");
    }
  };

  if (loading) {
    return <p>Loading applications...</p>;
  }

  const appliedCount = applications.filter(
    (item) => item.applicationStatus?.toUpperCase() === "APPLIED"
  ).length;

  const progressCount = applications.filter(
    (item) => item.applicationStatus?.toUpperCase() === "IN_PROGRESS"
  ).length;

  const notAppliedCount = applications.filter(
    (item) => item.applicationStatus?.toUpperCase() === "NOT_APPLIED"
  ).length;

  return (
    <div className="applications-page">

      {/* Page Header */}
      <div className="applications-header">
        <div>
          <span className="applications-eyebrow">APPLICATION TRACKER</span>
          <h1>My Applications</h1>
          <p>
            Manage your government exam applications and track your progress.
          </p>
        </div>

        <div className="applications-header-icon">
          <span>📋</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="application-stats">

        <div className="application-stat-card total-stat">
          <div className="stat-icon">📑</div>
          <div>
            <p>Total Applications</p>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="application-stat-card applied-stat">
          <div className="stat-icon">✓</div>
          <div>
            <p>Applied</p>
            <h2>{appliedCount}</h2>
          </div>
        </div>

        <div className="application-stat-card progress-stat">
          <div className="stat-icon">◷</div>
          <div>
            <p>In Progress</p>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="application-stat-card pending-stat">
          <div className="stat-icon">○</div>
          <div>
            <p>Not Applied</p>
            <h2>{notAppliedCount}</h2>
          </div>
        </div>

      </div>

      {/* Success / Error Message */}
      {notice && (
        <div className={`application-notice ${noticeType}`}>
          <span>{noticeType === "success" ? "✓" : "!"}</span>
          {notice}
        </div>
      )}

      {/* Main Content */}
      <div className="applications-layout">

        {/* Add Application Form */}
        <section className="application-form-card">
          <div className="application-section-heading">
            <div className="section-icon">＋</div>
            <div>
              <h2>Track an Exam</h2>
              <p>Add a new government exam application.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="application-form">

            <div className="application-field">
              <label htmlFor="examNotification">
                Exam Notification
              </label>

              <select
                id="examNotification"
                value={notificationId}
                onChange={(e) => setNotificationId(e.target.value)}
                required
              >
                <option value="">Choose an exam notification</option>

                {notifications.map((notification) => (
                  <option key={notification.id} value={notification.id}>
                    {notification.exam?.examName || "Exam"} -{" "}
                    {notification.notificationTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="application-field">
              <label htmlFor="examDate">Exam Date</label>

              <input
                id="examDate"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                required
              />
            </div>

            <div className="application-field">
              <label htmlFor="applicationStatus">
                Application Status
              </label>

              <select
                id="applicationStatus"
                value={applicationStatus}
                onChange={(e) => setApplicationStatus(e.target.value)}
              >
                <option value="APPLIED">Applied</option>
                <option value="NOT_APPLIED">Not Applied</option>
                <option value="IN_PROGRESS">In Progress</option>
              </select>
            </div>

            <button
              type="submit"
              className="add-application-button"
              disabled={submitting}
            >
              {submitting ? "Adding Application..." : "+ Add Application"}
            </button>

          </form>

          <div className="application-form-tip">
            <span>💡</span>
            Keep your application status updated to track your preparation journey.
          </div>
        </section>

        {/* Tracked Applications */}
        <section className="tracked-applications">
          <div className="tracked-applications-header">
            <div>
              <h2>Tracked Exams</h2>
              <p>Your saved application records and current progress.</p>
            </div>

            <span className="application-count">
              {applications.length} Records
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="application-empty-state">
              <div className="empty-icon">📂</div>
              <h3>No applications yet</h3>
              <p>
                Start tracking your government exam applications using
                the form.
              </p>
            </div>
          ) : (
            <div className="application-list">

              {applications.map((application) => (
                <article className="application-card" key={application.id}>

                  <div className="application-card-top">
                    <div className="application-card-title">
                      <div className="exam-icon">🎓</div>
                      <div>
                        <h3>
                          {application.notification?.exam?.examName || "Exam"}
                        </h3>
                        <p>
                          {application.notification?.notificationTitle ||
                            "Exam notification"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`application-status ${getStatusClass(
                        application.applicationStatus
                      )}`}
                    >
                      {application.applicationStatus?.replaceAll("_", " ") ||
                        "Unknown"}
                    </span>
                  </div>

                  <div className="application-card-details">

                    <div className="application-detail">
                      <span>📅</span>
                      <div>
                        <small>Exam Date</small>
                        <strong>{formatDate(application.examDate)}</strong>
                      </div>
                    </div>

                    <div className="application-detail">
                      <span>📝</span>
                      <div>
                        <small>Application Date</small>
                        <strong>
                          {formatDate(application.applicationDate)}
                        </strong>
                      </div>
                    </div>

                    {application.registrationNumber && (
                      <div className="application-detail">
                        <span>🔖</span>
                        <div>
                          <small>Registration Number</small>
                          <strong>{application.registrationNumber}</strong>
                        </div>
                      </div>
                    )}

                  </div>

                  <div className="application-card-footer">
                    <label htmlFor={`status-${application.id}`}>
                      Update application status
                    </label>

                    <select
                      id={`status-${application.id}`}
                      value={application.applicationStatus || "APPLIED"}
                      onChange={(e) =>
                        handleStatusUpdate(application.id, e.target.value)
                      }
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="NOT_APPLIED">Not Applied</option>
                      <option value="IN_PROGRESS">In Progress</option>
                    </select>
                  </div>

                </article>
              ))}

            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default Applications;
