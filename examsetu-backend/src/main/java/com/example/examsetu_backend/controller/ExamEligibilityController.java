
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.ExamEligibility;
import com.example.examsetu_backend.service.ExamEligibilityService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/eligibility")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamEligibilityController {

    private final ExamEligibilityService eligibilityService;

    public ExamEligibilityController(ExamEligibilityService eligibilityService) {
        this.eligibilityService = eligibilityService;
    }

    @PostMapping("/{notificationId}")
    public ExamEligibility addEligibility(
            @PathVariable Long notificationId,
            @RequestParam Long userId,
            @RequestBody ExamEligibility eligibility) {

        if (!eligibilityService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only admins can add eligibility"
            );
        }

        return eligibilityService.addEligibility(eligibility, notificationId);
    }

    @GetMapping
    public List<ExamEligibility> getAllEligibility() {
        return eligibilityService.getAllEligibility();
    }

    @GetMapping("/notification/{notificationId}")
    public List<ExamEligibility> getEligibilityByNotification(
            @PathVariable Long notificationId) {

        return eligibilityService.getEligibilityByNotification(notificationId);
    }
}
