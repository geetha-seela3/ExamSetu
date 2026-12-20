
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.SavedExam;
import com.example.examsetu_backend.service.SavedExamService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/saved-exams")
@CrossOrigin(origins = "http://localhost:5173")
public class SavedExamController {

    private final SavedExamService savedExamService;

    public SavedExamController(SavedExamService savedExamService) {
        this.savedExamService = savedExamService;
    }

    @PostMapping("/{userId}/{examId}")
    public SavedExam saveExam(
            @PathVariable Long userId,
            @PathVariable Long examId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return savedExamService.saveExam(userId, examId);
    }

    @GetMapping("/user/{userId}")
    public List<SavedExam> getSavedExams(
            @PathVariable Long userId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        return savedExamService.getSavedExams(userId);
    }

    @DeleteMapping("/{userId}/{examId}")
    public String removeSavedExam(
            @PathVariable Long userId,
            @PathVariable Long examId,
            @RequestParam Long requestingUserId) {

        checkUserAccess(userId, requestingUserId);

        savedExamService.removeSavedExam(userId, examId);
        return "Exam removed from saved list successfully";
    }

    private void checkUserAccess(Long userId, Long requestingUserId) {

        if (!userId.equals(requestingUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can access only your own saved exams"
            );
        }
    }
}
