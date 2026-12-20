
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.PreparationProgress;
import com.example.examsetu_backend.service.PreparationProgressService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/preparation")
@CrossOrigin(origins = "http://localhost:5173")
public class PreparationProgressController {

    private final PreparationProgressService progressService;

    public PreparationProgressController(
            PreparationProgressService progressService) {
        this.progressService = progressService;
    }

    @PostMapping("/{userId}/{syllabusId}")
    public PreparationProgress updateProgress(
            @PathVariable Long userId,
            @PathVariable Long syllabusId,
            @RequestParam Long requestingUserId,
            @RequestBody Map<String, String> request) {

        checkUserAccess(userId, requestingUserId);

        String status = request.get("status");

        return progressService.updateProgress(
                userId, syllabusId, status);
    }

    @GetMapping("/user/{userId}")
    public List<PreparationProgress> getProgress(
            @PathVariable Long userId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return progressService.getProgress(userId);
    }

    @GetMapping("/user/{userId}/exam/{examId}")
    public List<PreparationProgress> getProgressByExam(
            @PathVariable Long userId,
            @PathVariable Long examId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return progressService.getProgressByExam(userId, examId);
    }

    private void checkUserAccess(Long userId, Long requestingUserId) {

        if (!userId.equals(requestingUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can access only your own preparation progress"
            );
        }
    }
}
