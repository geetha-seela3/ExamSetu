package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.ExamEligibility;
import com.example.examsetu_backend.entity.ExamNotification;

import com.example.examsetu_backend.repository.ExamEligibilityRepository;
import com.example.examsetu_backend.repository.ExamNotificationRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamEligibilityService {

    private final ExamEligibilityRepository eligibilityRepository;
    private final ExamNotificationRepository notificationRepository;

    public ExamEligibilityService(
            ExamEligibilityRepository eligibilityRepository,
            ExamNotificationRepository notificationRepository) {

        this.eligibilityRepository = eligibilityRepository;
        this.notificationRepository = notificationRepository;
    }

    public ExamEligibility addEligibility(
            ExamEligibility eligibility, Long notificationId) {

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