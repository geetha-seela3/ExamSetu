
import { useEffect, useState } from "react";

function Home() {
  const [exams, setExams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [examResponse, notificationResponse] = await Promise.all([
          fetch("http://localhost:8080/api/exams"),
          fetch("http://localhost:8080/api/notifications"),
        ]);

        if (!examResponse.ok || !notificationResponse.ok) {
          throw new Error("Unable to load dashboard data");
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

  const activeNotifications = notifications.filter(
    (notification) =>
      ["ACTIVE", "OPEN"].includes(
        notification.status?.toUpperCase()
      )
  );

  return (
    <div className="home-page">
      <div className="welcome-section">
        <h1>Welcome to ExamSetu! 👋</h1>
        <p>
          Your journey towards a government career starts here.
          Explore opportunities and stay prepared.
        </p>
      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <span>🔍</span>
              <h2>{exams.length}</h2>
              <p>Total Exams</p>
            </div>

            <div className="dashboard-card">
              <span>🔔</span>
              <h2>{notifications.length}</h2>
              <p>Total Notifications</p>
            </div>

            <div className="dashboard-card">
              <span>📢</span>
              <h2>{activeNotifications.length}</h2>
              <p>Active Notifications</p>
            </div>
          </div>

          <div className="dashboard-section">
            <h2>Upcoming Notifications</h2>

            {notifications.length === 0 ? (
              <p>No notifications available currently.</p>
            ) : (
              notifications.slice(0, 5).map((notification) => (
                <div key={notification.id} className="notification-item">
                  <h3>{notification.notificationTitle}</h3>
                  <p>
                    Exam: {notification.exam?.examName || "Not specified"}
                  </p>
                  <p>
                    Application Deadline:{" "}
                    {notification.applicationEndDate || "Not announced"}
                  </p>
                  <p>Status: {notification.status || "Not specified"}</p>
                </div>
              ))
            )}
          </div>

          <div className="dashboard-section">
            <h2>Continue Your Preparation</h2>
            <p>
              Track your syllabus completion and preparation progress.
            </p>
            <p>Your preparation tracker will be available here soon.</p>
          </div>
        </>
      )}
    </div>
  );
}

export default Home;
