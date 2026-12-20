
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8080/api";

function ExploreExams({ userId }) {
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchExams() {
      try {
        const response = await fetch(`${BASE_URL}/exams`);

        if (!response.ok) {
          throw new Error("Failed to fetch exams");
        }

        const data = await response.json();
        setExams(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchExams();
  }, []);

  async function saveExam(examId) {
    setMessage("");
    setError("");

    if (!userId) {
      setError("Please log in to save exams.");
      return;
    }

    try {
      const response = await fetch(
        `${BASE_URL}/saved-exams/${userId}/${examId}?requestingUserId=${userId}`,
        { method: "POST" }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || "Unable to save exam");
      }

      setMessage("Exam saved successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredExams = exams.filter((exam) =>
    exam.examName?.toLowerCase().includes(search.toLowerCase()) ||
    exam.organization?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading exams...</p>;

  return (
    <div className="explore-page">
      <h1>Explore Government Exams</h1>
      <p className="profile-subtitle">
        Discover government examinations and find opportunities.
      </p>

      <input
        type="text"
        className="search-input"
        placeholder="Search exams or organizations..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {message && <p>{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="exam-grid">
        {filteredExams.map((exam) => (
          <div className="exam-card" key={exam.id}>
            <h2>{exam.examName}</h2>

            <p><strong>Organization:</strong> {exam.organization || "Not specified"}</p>
            <p><strong>Qualification:</strong> {exam.qualification || "Not specified"}</p>
            <p><strong>Eligible Branches:</strong> {exam.eligibleBranches || "Not specified"}</p>

            <p>
              <strong>Age Limit:</strong>{" "}
              {exam.minimumAge ?? "No minimum"} -{" "}
              {exam.maximumAge ?? "No maximum"}
            </p>

            <p><strong>Category:</strong> {exam.category?.name || "Not specified"}</p>

            <button
              className="save-button"
              onClick={() => saveExam(exam.id)}
            >
              🔖 Save Exam
            </button>
          </div>
        ))}
      </div>

      {filteredExams.length === 0 && <p>No matching exams found.</p>}
    </div>
  );
}

export default ExploreExams;
