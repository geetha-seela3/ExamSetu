
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.ExamApplication;
import com.example.examsetu_backend.entity.ExamNotification;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.ExamApplicationRepository;
import com.example.examsetu_backend.repository.ExamNotificationRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamApplicationService {

    private final ExamApplicationRepository applicationRepository;
    private final ExamNotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public ExamApplicationService(
            ExamApplicationRepository applicationRepository,
            ExamNotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public ExamApplication addApplication(
            ExamApplication application, Long notificationId, Long userId) {

        ExamNotification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check whether this student already added this notification
        List<ExamApplication> existingApplications =
                applicationRepository.findByUserIdAndNotificationId(userId, notificationId);

        if (!existingApplications.isEmpty()) {
            throw new RuntimeException("You have already added this exam notification.");
        }

        application.setNotification(notification);
        application.setUser(user);

        return applicationRepository.save(application);
    }

    public ExamApplication updateApplicationStatus(
            Long applicationId, Long userId, String status) {

        ExamApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (application.getUser() == null ||
                !application.getUser().getId().equals(userId)) {
            throw new RuntimeException("You cannot update this application");
        }

        if (!List.of("APPLIED", "NOT_APPLIED", "IN_PROGRESS")
                .contains(status)) {
            throw new RuntimeException("Invalid application status");
        }

        application.setApplicationStatus(status);

        return applicationRepository.save(application);
    }

    public List<ExamApplication> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<ExamApplication> getApplicationsByNotification(Long notificationId) {
        return applicationRepository.findByNotificationId(notificationId);
    }

    public List<ExamApplication> getApplicationsByStatus(String status) {
        return applicationRepository.findByApplicationStatusIgnoreCase(status);
    }

    public List<ExamApplication> getApplicationsByUser(Long userId) {
        return applicationRepository.findByUserId(userId);
    }

    public List<ExamApplication> getApplicationsByUserAndNotification(
            Long userId, Long notificationId) {

        return applicationRepository.findByUserIdAndNotificationId(userId, notificationId);
    }
}
