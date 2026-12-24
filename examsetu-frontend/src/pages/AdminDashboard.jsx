
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

const emptyExam = {
  examName: "",
  organization: "",
  qualification: "",
  eligibleBranches: "",
  minimumAge: "",
  maximumAge: "",
  notificationDate: "",
  applicationStartDate: "",
  applicationEndDate: "",
  officialWebsite: "",
  notificationLink: "",
  categoryId: "",
};

const emptyNotification = {
  notificationTitle: "",
  notificationNumber: "",
  releaseDate: "",
  applicationStartDate: "",
  applicationEndDate: "",
  examDate: "",
  notificationPdfLink: "",
  applicationLink: "",
  status: "UPCOMING",
  examId: "",
};

function AdminDashboard({ userId }) {
  const [editingExamId, setEditingExamId] = useState(null);

  const [stats, setStats] = useState({
    exams: 0,
    notifications: 0,
    categories: 0,
  });

  const [categories, setCategories] = useState([]);
  const [exams, setExams] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [exam, setExam] = useState(emptyExam);
  const [notification, setNotification] = useState(emptyNotification);

  const [selectedSyllabusExam, setSelectedSyllabusExam] = useState("");
  const [syllabusSubjects, setSyllabusSubjects] = useState([]);
  const [subjectName, setSubjectName] = useState("");
  const [topicInputs, setTopicInputs] = useState({});
  const [syllabusLoading, setSyllabusLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Common error handling
  const getErrorMessage = async (response, defaultMessage) => {
    const responseText = await response.text();
    return responseText || `${defaultMessage} (HTTP ${response.status})`;
  };

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setError("");

      const [examsRes, notificationsRes, categoriesRes] =
        await Promise.all([
          authenticatedFetch(`${BASE_URL}/exams`),
          authenticatedFetch(`${BASE_URL}/notifications`),
          authenticatedFetch(`${BASE_URL}/categories`),
        ]);

      if (!examsRes.ok || !notificationsRes.ok || !categoriesRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const examData = await examsRes.json();
      const notificationData = await notificationsRes.json();
      const categoryData = await categoriesRes.json();

      setExams(examData);
      setNotifications(notificationData);
      setCategories(categoryData);

      setStats({
        exams: examData.length,
        notifications: notificationData.length,
        categories: categoryData.length,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  // Remove duplicate exam names from notification dropdown
  const uniqueExams = exams.filter(
    (item, index, self) =>
      index ===
      self.findIndex(
        (examItem) =>
          examItem.examName?.trim().toLowerCase() ===
          item.examName?.trim().toLowerCase()
      )
  );

  // Notification form changes
  const handleNotificationChange = (e) => {
    const { name, value } = e.target;

    setNotification((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add notification
  const handleAddNotification = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!notification.examId) {
      setError("Please select an exam.");
      return;
    }

    if (!notification.notificationTitle.trim()) {
      setError("Please enter a notification title.");
      return;
    }

    setLoading(true);

    try {
      const notificationData = {
        notificationTitle: notification.notificationTitle.trim(),
        notificationNumber: notification.notificationNumber.trim(),
        releaseDate: notification.releaseDate || null,
        applicationStartDate: notification.applicationStartDate || null,
        applicationEndDate: notification.applicationEndDate || null,
        examDate: notification.examDate || null,
        notificationPdfLink: notification.notificationPdfLink.trim(),
        applicationLink: notification.applicationLink.trim(),
        status: notification.status,
        exam: {
          id: Number(notification.examId),
        },
      };

      const response = await authenticatedFetch(
        `${BASE_URL}/notifications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(notificationData),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to add notification")
        );
      }

      setMessage("Notification added successfully!");
      setNotification(emptyNotification);

      await fetchDashboardData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch syllabus subjects and their topics for an exam
  const fetchSyllabus = async (examId) => {
    if (!examId) {
      setSyllabusSubjects([]);
      return;
    }

    setSyllabusLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus/exam/${examId}`
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Failed to load syllabus")
        );
      }

      const subjects = await response.json();

      if (!Array.isArray(subjects)) {
        throw new Error("Invalid syllabus response from server");
      }

      const subjectsWithTopics = await Promise.all(
        subjects.map(async (subject) => {
          const topicResponse = await authenticatedFetch(
            `${BASE_URL}/syllabus-topics/subject/${subject.id}`
          );

          if (!topicResponse.ok) {
            throw new Error(
              await getErrorMessage(topicResponse, "Failed to load topics")
            );
          }

          const topicList = await topicResponse.json();

          return {
            ...subject,
            topicList: Array.isArray(topicList) ? topicList : [],
          };
        })
      );

      setSyllabusSubjects(subjectsWithTopics);
    } catch (err) {
      setSyllabusSubjects([]);
      setError(err.message);
    } finally {
      setSyllabusLoading(false);
    }
  };

  // Select syllabus exam
  const handleSyllabusExamChange = async (e) => {
    const examId = e.target.value;

    setSelectedSyllabusExam(examId);
    setSyllabusSubjects([]);
    setSubjectName("");
    setTopicInputs({});
    setMessage("");
    setError("");

    if (examId) {
      await fetchSyllabus(examId);
    }
  };

  // Add subject
  const handleAddSubject = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const trimmedSubjectName = subjectName.trim();

    if (!selectedSyllabusExam) {
      setError("Please select an exam first.");
      return;
    }

    if (!trimmedSubjectName) {
      setError("Please enter a subject name.");
      return;
    }

    setSyllabusLoading(true);

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus/${selectedSyllabusExam}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subjectName: trimmedSubjectName,
            topics: "",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to add subject")
        );
      }

      setSubjectName("");

      // Reload syllabus from backend
      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Subject added successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSyllabusLoading(false);
    }
  };

  // Add topic
  const handleAddTopic = async (syllabusId) => {
    const topicName = (topicInputs[syllabusId] || "").trim();

    setMessage("");
    setError("");

    if (!topicName) {
      setError("Please enter a topic name.");
      return;
    }

    setSyllabusLoading(true);

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus-topics/${syllabusId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ topicName }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to add topic")
        );
      }

      setTopicInputs((previous) => ({
        ...previous,
        [syllabusId]: "",
      }));

      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Topic added successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSyllabusLoading(false);
    }
  };

  // Edit subject
  const handleEditSubject = async (subject) => {
    const newName = window.prompt(
      "Enter updated subject name:",
      subject.subjectName
    );

    if (newName === null || !newName.trim()) return;

    setMessage("");
    setError("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus/${subject.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subjectName: newName.trim(),
            topics: subject.topics || "",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to update subject")
        );
      }

      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Subject updated successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete subject
  const handleDeleteSubject = async (subjectId) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus/${subjectId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to delete subject")
        );
      }

      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Subject deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit topic
  const handleEditTopic = async (topic) => {
    const newName = window.prompt(
      "Enter updated topic name:",
      topic.topicName
    );

    if (newName === null || !newName.trim()) return;

    setMessage("");
    setError("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus-topics/${topic.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            topicName: newName.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to update topic")
        );
      }

      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Topic updated successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete topic
  const handleDeleteTopic = async (topicId) => {
    if (!window.confirm("Are you sure you want to delete this topic?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/syllabus-topics/${topicId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to delete topic")
        );
      }

      await fetchSyllabus(selectedSyllabusExam);

      setMessage("Topic deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Fetch dashboard data on page load
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Add category
  const handleAddCategory = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await authenticatedFetch(
        `${BASE_URL}/categories`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to add category")
        );
      }

      setMessage("Category added successfully!");
      setName("");
      setDescription("");

      await fetchDashboardData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Exam form changes
  const handleExamChange = (e) => {
    const { name, value } = e.target;

    setExam((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Edit exam
  const handleEditExam = (item) => {
    setExam({
      examName: item.examName || "",
      organization: item.organization || "",
      qualification: item.qualification || "",
      eligibleBranches: item.eligibleBranches || "",
      minimumAge: item.minimumAge ?? "",
      maximumAge: item.maximumAge ?? "",
      notificationDate: item.notificationDate || "",
      applicationStartDate: item.applicationStartDate || "",
      applicationEndDate: item.applicationEndDate || "",
      officialWebsite: item.officialWebsite || "",
      notificationLink: item.notificationLink || "",
      categoryId: item.category?.id ? String(item.category.id) : "",
    });

    setEditingExamId(item.id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel exam editing
  const handleCancelEdit = () => {
    setExam(emptyExam);
    setEditingExamId(null);
    setMessage("");
    setError("");
  };

  // Add or update exam
  const handleSaveExam = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    setLoading(true);

    try {
      const examData = {
        examName: exam.examName.trim(),
        organization: exam.organization.trim(),
        qualification: exam.qualification.trim(),
        eligibleBranches: exam.eligibleBranches.trim(),
        minimumAge:
          exam.minimumAge !== "" ? Number(exam.minimumAge) : null,
        maximumAge:
          exam.maximumAge !== "" ? Number(exam.maximumAge) : null,
        notificationDate: exam.notificationDate || null,
        applicationStartDate: exam.applicationStartDate || null,
        applicationEndDate: exam.applicationEndDate || null,
        officialWebsite: exam.officialWebsite.trim(),
        notificationLink: exam.notificationLink.trim(),
        category: {
          id: Number(exam.categoryId),
        },
      };

      const isEditing = editingExamId !== null;

      const url = isEditing
        ? `${BASE_URL}/exams/${editingExamId}`
        : `${BASE_URL}/exams`;

      const response = await authenticatedFetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(examData),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to save exam")
        );
      }

      setMessage(
        isEditing
          ? "Exam updated successfully!"
          : "Exam added successfully!"
      );

      setExam(emptyExam);
      setEditingExamId(null);

      await fetchDashboardData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Common styles
  const cardStyle = {
    background: "var(--card-bg, #ffffff)",
    color: "var(--text-color, #222)",
    padding: "24px",
    borderRadius: "12px",
    border: "1px solid var(--border-color, #ddd)",
    marginBottom: "20px",
  };

  const inputStyle = {
    width: "100%",
    padding: "11px",
    margin: "7px 0 15px",
    boxSizing: "border-box",
    borderRadius: "6px",
    border: "1px solid #ccc",
  };

  const buttonStyle = {
    padding: "9px 16px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    marginRight: "10px",
    marginTop: "8px",
  };

  return (
    <div style={{ padding: "25px" }}>
      <h1>Admin Dashboard</h1>

      <p>Manage government exams and preparation information.</p>

      {/* Dashboard Statistics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "20px",
          marginTop: "25px",
        }}
      >
        <div style={cardStyle}>
          <h3>Total Exams</h3>
          <h1>{stats.exams}</h1>
        </div>

        <div style={cardStyle}>
          <h3>Notifications</h3>
          <h1>{stats.notifications}</h1>
        </div>

        <div style={cardStyle}>
          <h3>Categories</h3>
          <h1>{stats.categories}</h1>
        </div>
      </div>

      {message && <p style={{ color: "green" }}>{message}</p>}

      {error && (
        <p style={{ color: "red", overflowWrap: "anywhere" }}>
          {error}
        </p>
      )}

      {/* Exam Management */}
      <h2>Exam Management</h2>

      <div style={cardStyle}>
        <h3>
          {editingExamId !== null ? "Edit Exam" : "Add New Exam"}
        </h3>

        <form onSubmit={handleSaveExam}>
          <label>Exam Name *</label>

          <input
            style={inputStyle}
            name="examName"
            value={exam.examName}
            onChange={handleExamChange}
            required
            placeholder="Enter exam name"
          />

          <label>Organization</label>

          <input
            style={inputStyle}
            name="organization"
            value={exam.organization}
            onChange={handleExamChange}
            placeholder="Enter organization"
          />

          <label>Exam Category *</label>

          <select
            style={inputStyle}
            name="categoryId"
            value={exam.categoryId}
            onChange={handleExamChange}
            required
          >
            <option value="">Select category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>Qualification</label>

          <input
            style={inputStyle}
            name="qualification"
            value={exam.qualification}
            onChange={handleExamChange}
            placeholder="Required qualification"
          />

          <label>Eligible Branches</label>

          <input
            style={inputStyle}
            name="eligibleBranches"
            value={exam.eligibleBranches}
            onChange={handleExamChange}
            placeholder="CSE, ECE, EEE, All branches..."
          />

          <label>Minimum Age</label>

          <input
            style={inputStyle}
            type="number"
            name="minimumAge"
            value={exam.minimumAge}
            onChange={handleExamChange}
          />

          <label>Maximum Age</label>

          <input
            style={inputStyle}
            type="number"
            name="maximumAge"
            value={exam.maximumAge}
            onChange={handleExamChange}
          />

          <label>Notification Date</label>

          <input
            style={inputStyle}
            type="date"
            name="notificationDate"
            value={exam.notificationDate}
            onChange={handleExamChange}
          />

          <label>Application Start Date</label>

          <input
            style={inputStyle}
            type="date"
            name="applicationStartDate"
            value={exam.applicationStartDate}
            onChange={handleExamChange}
          />

          <label>Application End Date</label>

          <input
            style={inputStyle}
            type="date"
            name="applicationEndDate"
            value={exam.applicationEndDate}
            onChange={handleExamChange}
          />

          <label>Official Website</label>

          <input
            style={inputStyle}
            type="url"
            name="officialWebsite"
            value={exam.officialWebsite}
            onChange={handleExamChange}
            placeholder="https://example.gov.in"
          />

          <label>Notification Link</label>

          <input
            style={inputStyle}
            type="url"
            name="notificationLink"
            value={exam.notificationLink}
            onChange={handleExamChange}
            placeholder="https://example.gov.in/notification"
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : editingExamId !== null
                ? "Update Exam"
                : "Add Exam"}
          </button>

          {editingExamId !== null && (
            <button
              type="button"
              style={buttonStyle}
              onClick={handleCancelEdit}
              disabled={loading}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Existing Exams */}
      <h2>Existing Exams</h2>

      <div style={cardStyle}>
        {exams.length === 0 ? (
          <p>No exams available.</p>
        ) : (
          exams.map((item) => (
            <div
              key={item.id}
              style={{
                padding: "15px 0",
                borderBottom: "1px solid var(--border-color, #ddd)",
              }}
            >
              <h3>{item.examName}</h3>

              <p>
                Organization: {item.organization || "Not provided"}
              </p>

              <p>
                Category: {item.category?.name || "Not provided"}
              </p>

              <p>
                Qualification: {item.qualification || "Not provided"}
              </p>

              <button
                type="button"
                style={buttonStyle}
                onClick={() => handleEditExam(item)}
              >
                Edit
              </button>
            </div>
          ))
        )}
      </div>

      {/* Category Management */}
      <h2>Manage Exam Categories</h2>

      <div style={cardStyle}>
        <form onSubmit={handleAddCategory}>
          <label>Category Name</label>

          <input
            style={inputStyle}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Description</label>

          <textarea
            style={inputStyle}
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            Add Category
          </button>
        </form>

        {categories.map((category) => (
          <div key={category.id} style={{ padding: "10px 0" }}>
            <strong>{category.name}</strong>
            <p>{category.description}</p>
          </div>
        ))}
      </div>

      {/* Other Management Modules */}
      <h2>Other Management Modules</h2>

      <div style={cardStyle}>
        {/* Notification Management */}
        <h3>Notification Management</h3>

        <p>Add official exam notifications for students.</p>

        <form onSubmit={handleAddNotification}>
          <label>Select Exam *</label>

          <select
            style={inputStyle}
            name="examId"
            value={notification.examId}
            onChange={handleNotificationChange}
            required
          >
            <option value="">Select an exam</option>

            {uniqueExams.map((item) => (
              <option key={item.id} value={item.id}>
                {item.examName}
              </option>
            ))}
          </select>

          <label>Notification Title *</label>

          <input
            style={inputStyle}
            name="notificationTitle"
            value={notification.notificationTitle}
            onChange={handleNotificationChange}
            required
            placeholder="Enter notification title"
          />

          <label>Notification Number</label>

          <input
            style={inputStyle}
            name="notificationNumber"
            value={notification.notificationNumber}
            onChange={handleNotificationChange}
            placeholder="Enter notification number"
          />

          <label>Release Date</label>

          <input
            style={inputStyle}
            type="date"
            name="releaseDate"
            value={notification.releaseDate}
            onChange={handleNotificationChange}
          />

          <label>Application Start Date</label>

          <input
            style={inputStyle}
            type="date"
            name="applicationStartDate"
            value={notification.applicationStartDate}
            onChange={handleNotificationChange}
          />

          <label>Application End Date</label>

          <input
            style={inputStyle}
            type="date"
            name="applicationEndDate"
            value={notification.applicationEndDate}
            onChange={handleNotificationChange}
          />

          <label>Exam Date (if officially announced)</label>

          <input
            style={inputStyle}
            type="date"
            name="examDate"
            value={notification.examDate}
            onChange={handleNotificationChange}
          />

          <label>Notification PDF Link</label>

          <input
            style={inputStyle}
            type="url"
            name="notificationPdfLink"
            value={notification.notificationPdfLink}
            onChange={handleNotificationChange}
            placeholder="https://..."
          />

          <label>Application Link</label>

          <input
            style={inputStyle}
            type="url"
            name="applicationLink"
            value={notification.applicationLink}
            onChange={handleNotificationChange}
            placeholder="https://..."
          />

          <label>Notification Status</label>

          <select
            style={inputStyle}
            name="status"
            value={notification.status}
            onChange={handleNotificationChange}
          >
            <option value="UPCOMING">Upcoming</option>
            <option value="ACTIVE">Active</option>
            <option value="CLOSED">Closed</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Notification"}
          </button>
        </form>

        <hr />

        {/* Existing Notifications */}
        <h3>Existing Notifications</h3>

        {notifications.length === 0 ? (
          <p>No notifications available.</p>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              style={{
                padding: "12px 0",
                borderBottom: "1px solid var(--border-color, #ddd)",
              }}
            >
              <strong>{item.notificationTitle}</strong>

              <p>
                Exam: {item.exam?.examName || "Not available"}
              </p>

              <p>Status: {item.status || "Not specified"}</p>

              <p>
                Application period:{" "}
                {item.applicationStartDate || "Not specified"} to{" "}
                {item.applicationEndDate || "Not specified"}
              </p>
            </div>
          ))
        )}

        <hr />

        {/* Eligibility Management */}
        <h3>Eligibility Management</h3>

        <p>Manage qualification, age limits and eligibility criteria.</p>

        <hr />

        {/* Syllabus Management */}
        <h3>Syllabus Management</h3>

        <p>
          Select an exam and manage its subjects and individual topics.
        </p>

        <label>Select Exam</label>

        <select
          style={inputStyle}
          value={selectedSyllabusExam}
          onChange={handleSyllabusExamChange}
        >
          <option value="">Select an exam</option>

          {exams.map((item) => (
            <option key={item.id} value={item.id}>
              {item.examName}
            </option>
          ))}
        </select>

        {selectedSyllabusExam && (
          <>
            {/* Add Subject Form */}
            <form onSubmit={handleAddSubject}>
              <label>Subject Name</label>

              <input
                style={inputStyle}
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="Example: Quantitative Aptitude"
                required
                disabled={syllabusLoading}
              />

              <button
                type="submit"
                disabled={syllabusLoading || !subjectName.trim()}
              >
                {syllabusLoading ? "Please wait..." : "Add Subject"}
              </button>
            </form>

            <hr />

            <h3>Existing Subjects and Topics</h3>

            {syllabusLoading && <p>Loading syllabus...</p>}

            {!syllabusLoading && syllabusSubjects.length === 0 && (
              <p>No subjects added for this exam yet.</p>
            )}

            {/* Display Subjects */}
            {syllabusSubjects.map((subject) => (
              <div
                key={subject.id}
                style={{
                  border: "1px solid var(--border-color, #ddd)",
                  borderRadius: "8px",
                  padding: "15px",
                  marginBottom: "15px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <h4>{subject.subjectName}</h4>

                  <div>
                    <button
                      type="button"
                      style={buttonStyle}
                      onClick={() => handleEditSubject(subject)}
                      disabled={syllabusLoading}
                    >
                      Edit Subject
                    </button>

                    <button
                      type="button"
                      style={{
                        ...buttonStyle,
                        background: "#dc3545",
                        color: "white",
                      }}
                      onClick={() => handleDeleteSubject(subject.id)}
                      disabled={syllabusLoading}
                    >
                      Delete Subject
                    </button>
                  </div>
                </div>

                {/* Display Topics */}
                {subject.topicList?.length > 0 ? (
                  <ul>
                    {subject.topicList.map((topic) => (
                      <li
                        key={topic.id}
                        style={{ marginBottom: "12px" }}
                      >
                        <span>{topic.topicName}</span>

                        <button
                          type="button"
                          style={buttonStyle}
                          onClick={() => handleEditTopic(topic)}
                          disabled={syllabusLoading}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          style={{
                            ...buttonStyle,
                            background: "#dc3545",
                            color: "white",
                          }}
                          onClick={() => handleDeleteTopic(topic.id)}
                          disabled={syllabusLoading}
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No topics added yet.</p>
                )}

                {/* Add Topic */}
                <label>Add Topic</label>

                <input
                  style={inputStyle}
                  value={topicInputs[subject.id] || ""}
                  onChange={(e) =>
                    setTopicInputs((previous) => ({
                      ...previous,
                      [subject.id]: e.target.value,
                    }))
                  }
                  placeholder="Enter topic name"
                  disabled={syllabusLoading}
                />

                <button
                  type="button"
                  disabled={
                    syllabusLoading ||
                    !(topicInputs[subject.id] || "").trim()
                  }
                  onClick={() => handleAddTopic(subject.id)}
                >
                  Add Topic
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

