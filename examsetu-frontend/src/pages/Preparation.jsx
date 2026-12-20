
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8080/api";

function Preparation({ userId }) {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState({});
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch exams
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await fetch(`${BASE_URL}/exams`);

        if (!response.ok) {
          throw new Error("Unable to load exams");
        }

        const data = await response.json();
        setExams(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchExams();
  }, []);

  // Fetch subjects, topics and progress
  useEffect(() => {
    if (!selectedExam || !userId) return;

    const fetchPreparationData = async () => {
      setLoading(true);
      setError("");
      setSubjects([]);
      setTopics({});
      setProgress({});

      try {
        const subjectResponse = await fetch(
          `${BASE_URL}/syllabus/exam/${selectedExam}`
        );

        if (!subjectResponse.ok) {
          throw new Error("Unable to load subjects");
        }

        const subjectData = await subjectResponse.json();
        setSubjects(subjectData);

        const topicsBySubject = {};
        const progressByTopic = {};

        await Promise.all(
          subjectData.map(async (subject) => {
            const [topicsResponse, progressResponse] =
              await Promise.all([
                fetch(
                  `${BASE_URL}/syllabus-topics/subject/${subject.id}`
                ),
                fetch(
                  `${BASE_URL}/topic-progress/user/${userId}/subject/${subject.id}?requestingUserId=${userId}`
                ),
              ]);

            if (!topicsResponse.ok || !progressResponse.ok) {
              throw new Error("Unable to load topics or progress");
            }

            const topicsData = await topicsResponse.json();
            const progressData = await progressResponse.json();

            topicsBySubject[subject.id] = topicsData;

            progressData.forEach((item) => {
              progressByTopic[item.topic.id] = item.status;
            });
          })
        );

        setTopics(topicsBySubject);
        setProgress(progressByTopic);
      } catch (err) {
        console.error("Preparation loading error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPreparationData();
  }, [selectedExam, userId]);

  // Update individual topic status
  const updateTopicStatus = async (topicId, newStatus) => {
    try {
      const response = await fetch(
        `${BASE_URL}/topic-progress/${userId}/${topicId}?requestingUserId=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update topic progress");
      }

      setProgress((previous) => ({
        ...previous,
        [topicId]: newStatus,
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  // Calculate overall progress
  const allTopics = Object.values(topics).flat();

  const completedTopics = allTopics.filter(
    (topic) => progress[topic.id] === "COMPLETED"
  ).length;

  const totalTopics = allTopics.length;

  const percentage =
    totalTopics === 0
      ? 0
      : Math.round((completedTopics / totalTopics) * 100);

  // Calculate subject progress
  const getSubjectProgress = (subjectId) => {
    const subjectTopics = topics[subjectId] || [];

    const completed = subjectTopics.filter(
      (topic) => progress[topic.id] === "COMPLETED"
    ).length;

    return {
      completed,
      total: subjectTopics.length,
      percentage:
        subjectTopics.length === 0
          ? 0
          : Math.round((completed / subjectTopics.length) * 100),
    };
  };

  return (
    <div style={{ padding: "25px" }}>
      <h1>Preparation Tracker</h1>
      <p>Track your preparation topic by topic.</p>

      <div style={{ marginTop: "25px", marginBottom: "25px" }}>
        <h3>Select an Exam</h3>

        <select
          value={selectedExam}
          onChange={(e) => setSelectedExam(e.target.value)}
          style={{
            padding: "10px",
            width: "100%",
            maxWidth: "400px",
            borderRadius: "8px",
            marginTop: "8px",
          }}
        >
          <option value="">Select an exam</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.examName}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          padding: "20px",
          borderRadius: "12px",
          background: "var(--card-bg, #f3f4f6)",
          marginBottom: "30px",
        }}
      >
        <h2>Overall Preparation Progress</h2>
        <h3>{completedTopics} of {totalTopics} topics completed</h3>

        <div
          style={{
            height: "12px",
            background: "#d1d5db",
            borderRadius: "10px",
            overflow: "hidden",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              width: `${percentage}%`,
              height: "100%",
              background: "#16a34a",
            }}
          />
        </div>

        <p style={{ marginTop: "10px", fontWeight: "bold" }}>
          {percentage}% Completed
        </p>
      </div>

      <h2>Subjects and Topics</h2>

      {loading && <p>Loading preparation data...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && selectedExam && subjects.length === 0 && (
        <p>No subjects available for this exam.</p>
      )}

      {!selectedExam && <p>Please select an exam to view its syllabus.</p>}

      {!loading &&
        subjects.map((subject) => {
          const subjectProgress = getSubjectProgress(subject.id);
          const subjectTopics = topics[subject.id] || [];

          return (
            <div
              key={subject.id}
              style={{
                padding: "20px",
                border: "1px solid var(--border-color, #ddd)",
                borderRadius: "12px",
                marginTop: "20px",
                marginBottom: "20px",
              }}
            >
              <h2>{subject.subjectName}</h2>

              <p>
                {subjectProgress.completed} of {subjectProgress.total} topics completed
              </p>

              <div
                style={{
                  height: "8px",
                  background: "#d1d5db",
                  borderRadius: "10px",
                  overflow: "hidden",
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    width: `${subjectProgress.percentage}%`,
                    height: "100%",
                    background: "#16a34a",
                  }}
                />
              </div>

              {subjectTopics.length === 0 ? (
                <p>No individual topics added yet.</p>
              ) : (
                subjectTopics.map((topic) => (
                  <div
                    key={topic.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      padding: "12px",
                      border: "1px solid var(--border-color, #ddd)",
                      borderRadius: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    <span>{topic.topicName}</span>

                    <select
                      value={progress[topic.id] || "NOT_STARTED"}
                      onChange={(e) =>
                        updateTopicStatus(topic.id, e.target.value)
                      }
                      style={{
                        padding: "8px",
                        borderRadius: "6px",
                      }}
                    >
                      <option value="NOT_STARTED">Not Started</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          );
        })}
    </div>
  );
}

export default Preparation;
