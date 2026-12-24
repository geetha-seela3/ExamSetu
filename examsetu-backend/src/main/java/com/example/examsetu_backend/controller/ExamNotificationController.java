
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.ExamNotification;
import com.example.examsetu_backend.service.ExamNotificationService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamNotificationController {

    private final ExamNotificationService notificationService;

    public ExamNotificationController(
            ExamNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Add notification - Admin only
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ExamNotification addNotification(
            @RequestBody ExamNotification notification) {

        return notificationService.addNotification(notification);
    }

    // Get all notifications
    @GetMapping
    public List<ExamNotification> getAllNotifications() {
        return notificationService.getAllNotifications();
    }

    // Get notifications by exam
    @GetMapping("/exam/{examId}")
    public List<ExamNotification> getNotificationsByExam(
            @PathVariable Long examId) {
        return notificationService.getNotificationsByExam(examId);
    }

    // Get notifications by status
    @GetMapping("/status/{status}")
    public List<ExamNotification> getNotificationsByStatus(
            @PathVariable String status) {
        return notificationService.getNotificationsByStatus(status);
    }
}
