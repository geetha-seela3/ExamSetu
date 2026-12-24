package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.ExamEligibility;
import com.example.examsetu_backend.service.ExamEligibilityService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/eligibility")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamEligibilityController {

    private final ExamEligibilityService eligibilityService;

    public ExamEligibilityController(ExamEligibilityService eligibilityService) {
        this.eligibilityService = eligibilityService;
    }

    // Add eligibility - Admin only
    @PostMapping("/{notificationId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ExamEligibility addEligibility(
            @PathVariable Long notificationId,
            @RequestBody ExamEligibility eligibility) {

        return eligibilityService.addEligibility(eligibility, notificationId);
    }

    // Get all eligibility criteria
    @GetMapping
    public List<ExamEligibility> getAllEligibility() {
        return eligibilityService.getAllEligibility();
    }

    // Get eligibility by notification
    @GetMapping("/notification/{notificationId}")
    public List<ExamEligibility> getEligibilityByNotification(
            @PathVariable Long notificationId) {

        return eligibilityService.getEligibilityByNotification(notificationId);
    }
}