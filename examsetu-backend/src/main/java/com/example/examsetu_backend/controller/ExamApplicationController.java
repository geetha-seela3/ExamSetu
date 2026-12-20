
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.ExamApplication;
import com.example.examsetu_backend.service.ExamApplicationService;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamApplicationController {

    private final ExamApplicationService applicationService;

    public ExamApplicationController(ExamApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/{notificationId}/user/{userId}")
    public ExamApplication addApplication(
            @PathVariable Long notificationId,
            @PathVariable Long userId,
            @RequestBody ExamApplication application) {

        return applicationService.addApplication(application, notificationId, userId);
    }

    // Update application status
    @PutMapping("/{applicationId}/user/{userId}/status")
    public ExamApplication updateApplicationStatus(
            @PathVariable Long applicationId,
            @PathVariable Long userId,
            @RequestBody Map<String, String> request) {

        return applicationService.updateApplicationStatus(
                applicationId, userId, request.get("applicationStatus"));
    }

    @GetMapping
    public List<ExamApplication> getAllApplications() {
        return applicationService.getAllApplications();
    }

    @GetMapping("/notification/{notificationId}")
    public List<ExamApplication> getApplicationsByNotification(
            @PathVariable Long notificationId) {
        return applicationService.getApplicationsByNotification(notificationId);
    }

    @GetMapping("/status/{status}")
    public List<ExamApplication> getApplicationsByStatus(
            @PathVariable String status) {
        return applicationService.getApplicationsByStatus(status);
    }

    @GetMapping("/user/{userId}")
    public List<ExamApplication> getApplicationsByUser(
            @PathVariable Long userId) {
        return applicationService.getApplicationsByUser(userId);
    }

    @GetMapping("/user/{userId}/notification/{notificationId}")
    public List<ExamApplication> getApplicationsByUserAndNotification(
            @PathVariable Long userId,
            @PathVariable Long notificationId) {
        return applicationService.getApplicationsByUserAndNotification(userId, notificationId);
    }
}
