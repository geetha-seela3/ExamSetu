
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.TopicProgress;
import com.example.examsetu_backend.service.TopicProgressService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/topic-progress")
@CrossOrigin(origins = "http://localhost:5173")
public class TopicProgressController {

    private final TopicProgressService progressService;

    public TopicProgressController(TopicProgressService progressService) {
        this.progressService = progressService;
    }

    @PostMapping("/{userId}/{topicId}")
    public TopicProgress updateProgress(
            @PathVariable Long userId,
            @PathVariable Long topicId,
            @RequestParam Long requestingUserId,
            @RequestBody ProgressRequest request) {

        checkUserAccess(userId, requestingUserId);

        return progressService.updateProgress(
                userId, topicId, request.getStatus());
    }

    @GetMapping("/user/{userId}")
    public List<TopicProgress> getProgress(
            @PathVariable Long userId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return progressService.getProgress(userId);
    }

    @GetMapping("/user/{userId}/subject/{syllabusId}")
    public List<TopicProgress> getProgressBySubject(
            @PathVariable Long userId,
            @PathVariable Long syllabusId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return progressService.getProgressBySubject(userId, syllabusId);
    }

    private void checkUserAccess(Long userId, Long requestingUserId) {
        if (!userId.equals(requestingUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another student's progress");
        }
    }

    public static class ProgressRequest {
        private String status;

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}
