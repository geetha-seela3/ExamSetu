
import { useEffect, useState } from "react";
import { authenticatedFetch } from "../services/authservice";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;
const STUDENT_EMAIL = "newstudent@gmail.com";

// Calculate student's age
function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;

  const birthDate = new Date(dateOfBirth);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

  if (birthdayNotReached) age--;

  return age;
}

// Check qualification
function checkQualification(profileQualification, requiredQualification) {
  if (!requiredQualification) return true;

  const profileValue = profileQualification?.toLowerCase().trim();
  const requiredValue = requiredQualification?.toLowerCase().trim();

  if (!profileValue || !requiredValue) return false;

  if (profileValue === requiredValue) return true;

  const bachelorQualifications = [
    "b.tech",
    "btech",
    "b.e.",
    "be",
    "bachelor's degree",
    "bachelors degree",
  ];

  if (
    requiredValue.includes("bachelor") &&
    bachelorQualifications.includes(profileValue)
  ) {
    return true;
  }

  return false;
}

// Check eligibility
function checkEligibility(profile, requirement) {
  const reasons = [];
  const age = calculateAge(profile.dateOfBirth);

  const qualificationMatch = checkQualification(
    profile.qualification,
    requirement.qualification
  );

  if (!qualificationMatch) {
    reasons.push("Qualification does not match");
  }

  const branchRequirement = requirement.eligibleBranches
    ?.toLowerCase()
    .trim();

  const studentBranch = profile.engineeringBranch
    ?.toLowerCase()
    .trim();

  const branchMatch =
    !branchRequirement ||
    branchRequirement === "all" ||
    branchRequirement === "all branches" ||
    branchRequirement
      .split(",")
      .map((branch) => branch.trim())
      .includes(studentBranch);

  if (!branchMatch) {
    reasons.push("Engineering branch does not match");
  }

  const ageMatch =
    age !== null &&
    (requirement.minimumAge == null ||
      age >= requirement.minimumAge) &&
    (requirement.maximumAge == null ||
      age <= requirement.maximumAge);

  if (!ageMatch) {
    reasons.push("Age requirement is not satisfied");
  }

  const nationalityMatch =
    !requirement.nationality ||
    profile.nationality?.toLowerCase().trim() ===
      requirement.nationality.toLowerCase().trim();

  if (!nationalityMatch) {
    reasons.push("Nationality does not match");
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    age,
  };
}

// Check whether the application deadline has not passed
function isNotificationActive(notification) {
  const deadline = notification.applicationEndDate;

  // Keep notifications without a deadline visible
  if (!deadline) return true;

  // Parse YYYY-MM-DD as a local calendar date
  const dateParts = deadline.split("-").map(Number);

  if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) {
    return true;
  }

  const [year, month, day] = dateParts;

  const deadlineDate = new Date(year, month - 1, day);
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  return deadlineDate >= today;
}

// Group notifications belonging to the same exam
function groupNotificationsByExam(notifications) {
  const groups = new Map();

  notifications.forEach((notification) => {
    const examName =
      notification.exam?.examName ||
      notification.examName ||
      "Government Exam";

    const examId =
      notification.exam?.id ??
      notification.examId ??
      examName;

    if (!groups.has(examId)) {
      groups.set(examId, {
        examId,
        examName,
        notifications: [],
      });
    }

    groups.get(examId).notifications.push(notification);
  });

  return Array.from(groups.values());
}

function Eligibility() {
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [criteria, setCriteria] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEligibilityData() {
      try {
        const [profileResponse, notificationResponse] =
          await Promise.all([
            authenticatedFetch(`${BASE_URL}/profile/${STUDENT_EMAIL}`),
            authenticatedFetch(`${BASE_URL}/notifications`),
          ]);

        if (!profileResponse.ok || !notificationResponse.ok) {
          throw new Error("Unable to load eligibility data");
        }

        const profileData = await profileResponse.json();
        const notificationData = await notificationResponse.json();

        setProfile(profileData);

        // Hide notifications whose application deadlines have passed
        const activeNotifications = notificationData.filter(
          isNotificationActive
        );

        setNotifications(activeNotifications);

        // Fetch criteria only for visible notifications
        const criteriaResults = await Promise.all(
          activeNotifications.map(async (notification) => {
            const response = await authenticatedFetch(
              `${BASE_URL}/eligibility/notification/${notification.id}`
            );

            if (!response.ok) {
              throw new Error(
                "Unable to load exam eligibility criteria"
              );
            }

            return {
              notificationId: notification.id,
              data: await response.json(),
            };
          })
        );

        const criteriaMap = {};

        criteriaResults.forEach((item) => {
          criteriaMap[item.notificationId] = item.data;
        });

        setCriteria(criteriaMap);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEligibilityData();
  }, []);

  if (loading) {
    return <p>Checking your eligibility...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  const groupedNotifications = groupNotificationsByExam(notifications);

  return (
    <div className="eligibility-page">
      <h1>Check Exam Eligibility</h1>

      <p className="profile-subtitle">
        Find government exams that match your educational and personal details.
      </p>

      {/* Student Profile */}
      <div className="profile-details">
        <h3>Your Profile</h3>

        <div className="profile-grid">
          <div>
            <label>Qualification</label>
            <p>{profile?.qualification || "Not added"}</p>
          </div>

          <div>
            <label>Engineering Branch</label>
            <p>{profile?.engineeringBranch || "Not added"}</p>
          </div>

          <div>
            <label>Age</label>
            <p>
              {calculateAge(profile?.dateOfBirth) ?? "Not available"}
            </p>
          </div>

          <div>
            <label>Nationality</label>
            <p>{profile?.nationality || "Not added"}</p>
          </div>
        </div>
      </div>

      {/* Eligibility Results */}
      <h2>Eligibility Results</h2>

      {groupedNotifications.length === 0 && (
        <p>No active exam notifications available.</p>
      )}

      <div className="eligibility-list">
        {groupedNotifications.map((examGroup) => (
          <div className="exam-card" key={examGroup.examId}>
            {/* One heading per exam */}
            <h3>{examGroup.examName}</h3>

            {/* Active notifications under the exam */}
            {examGroup.notifications.map((notification) => {
              const requirements = criteria[notification.id] || [];

              return (
                <div
                  className="notification-section"
                  key={notification.id}
                >
                  <h4>
                    Notification: {notification.notificationTitle}
                  </h4>

                  <p>
                    <strong>Application Deadline:</strong>{" "}
                    {notification.applicationEndDate || "Not announced"}
                  </p>

                  {requirements.length === 0 ? (
                    <p>
                      Eligibility criteria have not been added yet.
                    </p>
                  ) : (
                    requirements.map((requirement) => {
                      const result = checkEligibility(
                        profile,
                        requirement
                      );

                      return (
                        <div key={requirement.id}>
                          <div className="eligibility-criteria">
                            <p>
                              <strong>Qualification:</strong>{" "}
                              {requirement.qualification || "Not specified"}
                            </p>

                            <p>
                              <strong>Eligible Branches:</strong>{" "}
                              {requirement.eligibleBranches || "Not specified"}
                            </p>

                            <p>
                              <strong>Age Limit:</strong>{" "}
                              {requirement.minimumAge ?? "No minimum"} -{" "}
                              {requirement.maximumAge ?? "No maximum"}
                            </p>

                            <p>
                              <strong>Nationality:</strong>{" "}
                              {requirement.nationality || "Not specified"}
                            </p>

                            {requirement.additionalConditions && (
                              <p>
                                <strong>Additional Conditions:</strong>{" "}
                                {requirement.additionalConditions}
                              </p>
                            )}
                          </div>

                          <h4
                            className={
                              result.eligible
                                ? "eligibility-success"
                                : "eligibility-failure"
                            }
                          >
                            {result.eligible
                              ? "✓ Eligible"
                              : "✗ Not Eligible"}
                          </h4>

                          {!result.eligible &&
                            result.reasons.map((reason, index) => (
                              <p key={index}>{reason}</p>
                            ))}
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Eligibility;

