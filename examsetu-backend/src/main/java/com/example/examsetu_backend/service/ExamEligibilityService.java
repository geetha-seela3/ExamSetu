
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.ExamEligibility;
import com.example.examsetu_backend.entity.ExamNotification;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.ExamEligibilityRepository;
import com.example.examsetu_backend.repository.ExamNotificationRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamEligibilityService {

    private final ExamEligibilityRepository eligibilityRepository;
    private final ExamNotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public ExamEligibilityService(
            ExamEligibilityRepository eligibilityRepository,
            ExamNotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.eligibilityRepository = eligibilityRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public boolean isAdmin(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "ADMIN".equalsIgnoreCase(user.getRole());
    }

    public ExamEligibility addEligibility(ExamEligibility eligibility, Long notificationId) {

        ExamNotification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        eligibility.setNotification(notification);

        return eligibilityRepository.save(eligibility);
    }

    public List<ExamEligibility> getAllEligibility() {
        return eligibilityRepository.findAll();
    }

    public List<ExamEligibility> getEligibilityByNotification(Long notificationId) {
        return eligibilityRepository.findByNotificationId(notificationId);
    }
}
