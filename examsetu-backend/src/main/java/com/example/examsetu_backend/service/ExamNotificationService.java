
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.Exam;
import com.example.examsetu_backend.entity.ExamNotification;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.ExamRepository;
import com.example.examsetu_backend.repository.ExamNotificationRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamNotificationService {

    private final ExamNotificationRepository notificationRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;

    public ExamNotificationService(
            ExamNotificationRepository notificationRepository,
            ExamRepository examRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.examRepository = examRepository;
        this.userRepository = userRepository;
    }

    // Check admin role
    public boolean isAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "ADMIN".equalsIgnoreCase(user.getRole());
    }

    // Add notification
    public ExamNotification addNotification(ExamNotification notification) {

        if (notification.getExam() == null ||
                notification.getExam().getId() == null) {
            throw new RuntimeException("Exam is required");
        }

        Exam exam = examRepository.findById(
                notification.getExam().getId()
        ).orElseThrow(() -> new RuntimeException("Exam not found"));

        notification.setExam(exam);

        return notificationRepository.save(notification);
    }

    // Get all notifications
    public List<ExamNotification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    // Get notifications for a particular exam
    public List<ExamNotification> getNotificationsByExam(Long examId) {

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        return notificationRepository.findByExam(exam);
    }

    // Get notifications by status
    public List<ExamNotification> getNotificationsByStatus(String status) {
        return notificationRepository.findByStatusIgnoreCase(status);
    }
}
