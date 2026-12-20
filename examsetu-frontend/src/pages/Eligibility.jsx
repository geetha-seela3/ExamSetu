
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8080/api";
const STUDENT_EMAIL = "newstudent@gmail.com";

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

function checkEligibility(profile, requirement) {
  const reasons = [];
  const age = calculateAge(profile.dateOfBirth);

  // Qualification check
  const qualificationMatch = checkQualification(
    profile.qualification,
    requirement.qualification
  );

  if (!qualificationMatch) {
    reasons.push("Qualification does not match");
  }

  // Engineering branch check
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

  // Age check
  const ageMatch =
    age !== null &&
    (requirement.minimumAge == null ||
      age >= requirement.minimumAge) &&
    (requirement.maximumAge == null ||
      age <= requirement.maximumAge);

  if (!ageMatch) {
    reasons.push("Age requirement is not satisfied");
  }

  // Nationality check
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
            fetch(`${BASE_URL}/profile/${STUDENT_EMAIL}`),
            fetch(`${BASE_URL}/notifications`),
          ]);

        if (!profileResponse.ok || !notificationResponse.ok) {
          throw new Error("Unable to load eligibility data");
        }

        const profileData = await profileResponse.json();
        const notificationData = await notificationResponse.json();

        setProfile(profileData);
        setNotifications(notificationData);

        const criteriaResults = await Promise.all(
          notificationData.map(async (notification) => {
            const response = await fetch(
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

  return (
    <div className="eligibility-page">
      <h1>Check Exam Eligibility</h1>

      <p className="profile-subtitle">
        Find government exams that match your educational and personal details.
      </p>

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
            <p>{calculateAge(profile?.dateOfBirth) ?? "Not available"}</p>
          </div>

          <div>
            <label>Nationality</label>
            <p>{profile?.nationality || "Not added"}</p>
          </div>
        </div>
      </div>

      <h2>Eligibility Results</h2>

      {notifications.length === 0 && (
        <p>No exam notifications available.</p>
      )}

      <div className="eligibility-list">
        {notifications.map((notification) => {
          const requirements = criteria[notification.id] || [];

          return (
            <div className="exam-card" key={notification.id}>
              <h3>
                {notification.exam?.examName || "Government Exam"}
              </h3>

              <p>
                <strong>Notification:</strong>{" "}
                {notification.notificationTitle}
              </p>

              <p>
                <strong>Application Deadline:</strong>{" "}
                {notification.applicationEndDate || "Not announced"}
              </p>

              {requirements.length === 0 ? (
                <p>Eligibility criteria have not been added yet.</p>
              ) : (
                requirements.map((requirement) => {
                  const result = checkEligibility(profile, requirement);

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
    </div>
  );
}

export default Eligibility;
