
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL;

function Applications({ userId }) {
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationId, setNotificationId] = useState("");
  const [examDate, setExamDate] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("APPLIED");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      setMessage("");

      const appResponse = await fetch(
        `${BASE_URL}/api/applications/user/${userId}`
      );

      const notificationResponse = await fetch(
        `${BASE_URL}/api/notifications`
      );

      if (!appResponse.ok || !notificationResponse.ok) {
        throw new Error("Failed to fetch data");
      }

      setApplications(await appResponse.json());
      setNotifications(await notificationResponse.json());
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchData();
    }
  }, [userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!notificationId || !examDate) {
      setMessage("Please select an exam and enter your exam date.");
      return;
    }

    try {
      const response = await fetch(
        `${BASE_URL}/api/applications/${notificationId}/user/${userId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicationStatus,
            examDate,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add application");
      }

      setMessage("Application added successfully!");
      setNotificationId("");
      setExamDate("");
      setApplicationStatus("APPLIED");

      await fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      const response = await fetch(
        `${BASE_URL}/api/applications/${applicationId}/user/${userId}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicationStatus: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      setMessage("Application status updated successfully!");
      await fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return <p>Loading applications...</p>;
  }

  return (
    <div className="page-container">
      <h2>My Applications</h2>

      <form onSubmit={handleSubmit} className="application-form">
        <label>Select Exam Notification</label>

        <select
          value={notificationId}
          onChange={(e) => setNotificationId(e.target.value)}
          required
        >
          <option value="">Choose notification</option>

          {notifications.map((notification) => (
            <option key={notification.id} value={notification.id}>
              {notification.notificationTitle}
            </option>
          ))}
        </select>

        <label>Your Exam Date</label>

        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          required
        />

        <label>Application Status</label>

        <select
          value={applicationStatus}
          onChange={(e) => setApplicationStatus(e.target.value)}
        >
          <option value="APPLIED">Applied</option>
          <option value="NOT_APPLIED">Not Applied</option>
          <option value="IN_PROGRESS">In Progress</option>
        </select>

        <button type="submit">Add Application</button>
      </form>

      {message && <p>{message}</p>}

      <h3>My Tracked Exams</h3>

      {applications.length === 0 ? (
        <p>No applications added yet.</p>
      ) : (
        applications.map((application) => (
          <div className="application-card" key={application.id}>
            <h3>
              {application.notification?.exam?.examName || "Exam"}
            </h3>

            <p>
              Notification: {application.notification?.notificationTitle}
            </p>

            <p>
              Your Exam Date: {application.examDate || "Not entered"}
            </p>

            <p>Current Status: {application.applicationStatus}</p>

            <label>Update Status</label>

            <select
              value={application.applicationStatus}
              onChange={(e) =>
                handleStatusUpdate(application.id, e.target.value)
              }
            >
              <option value="APPLIED">Applied</option>
              <option value="NOT_APPLIED">Not Applied</option>
              <option value="IN_PROGRESS">In Progress</option>
            </select>
          </div>
        ))
      )}
    </div>
  );
}

export default Applications;
