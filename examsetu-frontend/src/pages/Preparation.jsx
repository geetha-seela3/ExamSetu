
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";
import "./Preparation.css";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

function getStatusClass(status) {
  switch (status) {
    case "COMPLETED":
      return "topic-status-completed";
    case "IN_PROGRESS":
      return "topic-status-progress";
    default:
      return "topic-status-pending";
  }
}

function Preparation({ userId }) {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState({});
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingTopics, setUpdatingTopics] = useState(new Set());

  // Fetch exams
  useEffect(() => {
    async function fetchExams() {
      try {
        const response = await authenticatedFetch(`${BASE_URL}/exams`);

        if (!response.ok) {
          throw new Error("Unable to load exams");
        }

        const data = await response.json();
        setExams(data);
      } catch (err) {
        setError(err.message);
      }
    }

    fetchExams();
  }, []);

  // Fetch subjects, topics and progress
  useEffect(() => {
    if (!selectedExam) {
      setSubjects([]);
      setTopics({});
      setProgress({});
      setLoading(false);
      return;
    }

    if (!userId) {
      setError("Please log in to view your preparation progress.");
      return;
    }

    let cancelled = false;

    async function fetchPreparationData() {
      setLoading(true);
      setError("");
      setSubjects([]);
      setTopics({});
      setProgress({});

      try {
        const subjectResponse = await authenticatedFetch(
          `${BASE_URL}/syllabus/exam/${selectedExam}`
        );

        if (!subjectResponse.ok) {
          throw new Error("Unable to load subjects");
        }

        const subjectData = await subjectResponse.json();

        const topicsBySubject = {};
        const progressByTopic = {};

        await Promise.all(
          subjectData.map(async (subject) => {
            const [topicsResponse, progressResponse] =
              await Promise.all([
                authenticatedFetch(
                  `${BASE_URL}/syllabus-topics/subject/${subject.id}`
                ),
                authenticatedFetch(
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
              if (item.topic?.id != null) {
                progressByTopic[item.topic.id] = item.status;
              }
            });
          })
        );

        if (!cancelled) {
          setSubjects(subjectData);
          setTopics(topicsBySubject);
          setProgress(progressByTopic);
        }
      } catch (err) {
        console.error("Preparation loading error:", err);

        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchPreparationData();

    return () => {
      cancelled = true;
    };
  }, [selectedExam, userId]);

  // Update individual topic status
  const updateTopicStatus = async (topicId, newStatus) => {
    const topicKey = String(topicId);

    setError("");

    setUpdatingTopics((previous) => {
      const updated = new Set(previous);
      updated.add(topicKey);
      return updated;
    });

    try {
      const response = await authenticatedFetch(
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
      setError(err.message);
    } finally {
      setUpdatingTopics((previous) => {
        const updated = new Set(previous);
        updated.delete(topicKey);
        return updated;
      });
    }
  };

  // Calculate overall progress
  const allTopics = Object.values(topics).flat();

  const completedTopics = allTopics.filter(
    (topic) => progress[topic.id] === "COMPLETED"
  ).length;

  const inProgressTopics = allTopics.filter(
    (topic) => progress[topic.id] === "IN_PROGRESS"
  ).length;

  const totalTopics = allTopics.length;

  const notStartedTopics = Math.max(
    0,
    totalTopics - completedTopics - inProgressTopics
  );

  const percentage =
    totalTopics === 0
      ? 0
      : Math.round((completedTopics / totalTopics) * 100);

  const selectedExamData = exams.find(
    (exam) => String(exam.id) === String(selectedExam)
  );

  // Calculate subject-wise progress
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
    <div className="preparation-page">

      {/* Page Header */}
      <div className="preparation-header">
        <div>
          <span className="preparation-eyebrow">
            STUDY PLANNER
          </span>

          <h1>Preparation Tracker</h1>

          <p>
            Plan your studies, monitor topic-wise progress and stay
            consistent with your exam preparation.
          </p>
        </div>

        <div className="preparation-header-icon">
          📚
        </div>
      </div>

      {/* Exam Selection */}
      <section className="preparation-selector-card">
        <div className="preparation-section-heading">
          <div className="preparation-icon-box">🎯</div>

          <div>
            <h2>Select Your Exam</h2>
            <p>Choose an exam to view its subjects and topics.</p>
          </div>
        </div>

        <select
          className="preparation-exam-select"
          value={selectedExam}
          onChange={(e) => setSelectedExam(e.target.value)}
        >
          <option value="">Choose a government exam</option>

          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.examName}
            </option>
          ))}
        </select>

        {selectedExamData && (
          <div className="selected-exam-info">
            <span>Currently preparing for:</span>
            <strong>{selectedExamData.examName}</strong>
          </div>
        )}
      </section>

      {/* Error Message */}
      {error && (
        <div className="preparation-error">
          <span>!</span>
          {error}
        </div>
      )}

      {/* Overall Progress Dashboard */}
      {selectedExam && (
        <section className="preparation-overview">

          <div className="preparation-overview-header">
            <div>
              <span className="preparation-eyebrow">
                YOUR PERFORMANCE
              </span>

              <h2>Overall Preparation Progress</h2>

              <p>
                {completedTopics} out of {totalTopics} topics completed
              </p>
            </div>

            <div className="overall-percentage">
              {percentage}%
            </div>
          </div>

          <div className="overall-progress-track">
            <div
              className="overall-progress-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="preparation-stat-grid">

            <div className="preparation-stat-card">
              <div className="preparation-stat-icon total-topics-icon">
                📖
              </div>

              <div>
                <p>Total Topics</p>
                <h3>{totalTopics}</h3>
              </div>
            </div>

            <div className="preparation-stat-card">
              <div className="preparation-stat-icon completed-icon">
                ✓
              </div>

              <div>
                <p>Completed</p>
                <h3>{completedTopics}</h3>
              </div>
            </div>

            <div className="preparation-stat-card">
              <div className="preparation-stat-icon inprogress-icon">
                ◷
              </div>

              <div>
                <p>In Progress</p>
                <h3>{inProgressTopics}</h3>
              </div>
            </div>

            <div className="preparation-stat-card">
              <div className="preparation-stat-icon pending-icon">
                ○
              </div>

              <div>
                <p>Not Started</p>
                <h3>{notStartedTopics}</h3>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="preparation-loading">
          <div className="preparation-spinner" />
          <p>Loading your preparation data...</p>
        </div>
      )}

      {/* No Exam Selected */}
      {!selectedExam && !loading && (
        <div className="preparation-empty-state">
          <div className="preparation-empty-icon">📚</div>

          <h3>Start Your Preparation Journey</h3>

          <p>
            Select a government exam above to explore its syllabus,
            track your topics and monitor your progress.
          </p>
        </div>
      )}

      {/* Subjects and Topics */}
      {!loading && selectedExam && subjects.length === 0 && !error && (
        <div className="preparation-empty-state">
          <div className="preparation-empty-icon">📋</div>

          <h3>No Subjects Available</h3>

          <p>
            Syllabus subjects have not been added for this examination yet.
          </p>
        </div>
      )}

      {!loading && subjects.length > 0 && (
        <section className="preparation-subject-section">

          <div className="preparation-subject-heading">
            <div>
              <h2>Subjects and Topics</h2>
              <p>Update each topic as you progress through your syllabus.</p>
            </div>

            <span className="subject-count">
              {subjects.length} Subjects
            </span>
          </div>

          <div className="preparation-subject-list">

            {subjects.map((subject, subjectIndex) => {
              const subjectProgress = getSubjectProgress(subject.id);
              const subjectTopics = topics[subject.id] || [];

              return (
                <article
                  className="preparation-subject-card"
                  key={subject.id}
                >

                  {/* Subject Header */}
                  <div className="preparation-subject-top">

                    <div className="subject-title-group">
                      <div className="subject-number">
                        {String(subjectIndex + 1).padStart(2, "0")}
                      </div>

                      <div>
                        <h3>{subject.subjectName}</h3>

                        <p>
                          {subjectProgress.completed} of{" "}
                          {subjectProgress.total} topics completed
                        </p>
                      </div>
                    </div>

                    <div className="subject-percentage">
                      {subjectProgress.percentage}%
                    </div>

                  </div>

                  {/* Subject Progress Bar */}
                  <div className="subject-progress-track">
                    <div
                      className="subject-progress-fill"
                      style={{
                        width: `${subjectProgress.percentage}%`,
                      }}
                    />
                  </div>

                  {/* Topic List */}
                  <div className="preparation-topic-heading">
                    <h4>Topics</h4>

                    <span>
                      {subjectTopics.length} Topics
                    </span>
                  </div>

                  {subjectTopics.length === 0 ? (
                    <p className="no-topics-message">
                      No individual topics added yet.
                    </p>
                  ) : (
                    <div className="preparation-topic-list">

                      {subjectTopics.map((topic, topicIndex) => {
                        const status =
                          progress[topic.id] || "NOT_STARTED";

                        const isUpdating = updatingTopics.has(
                          String(topic.id)
                        );

                        return (
                          <div
                            className={`preparation-topic-row ${getStatusClass(
                              status
                            )}`}
                            key={topic.id}
                          >

                            <div className="topic-name-group">
                              <div className="topic-indicator">
                                {status === "COMPLETED"
                                  ? "✓"
                                  : topicIndex + 1}
                              </div>

                              <span>{topic.topicName}</span>
                            </div>

                            <select
                              aria-label={`Progress for ${topic.topicName}`}
                              className="topic-status-select"
                              value={status}
                              disabled={isUpdating}
                              onChange={(e) =>
                                updateTopicStatus(
                                  topic.id,
                                  e.target.value
                                )
                              }
                            >
                              <option value="NOT_STARTED">
                                Not Started
                              </option>

                              <option value="IN_PROGRESS">
                                In Progress
                              </option>

                              <option value="COMPLETED">
                                Completed
                              </option>
                            </select>

                          </div>
                        );
                      })}

                    </div>
                  )}

                </article>
              );
            })}

          </div>
        </section>
      )}
    </div>
  );
}

export default Preparation;

