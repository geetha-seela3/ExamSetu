
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.Exam;
import com.example.examsetu_backend.service.ExamService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    // Add a new exam - Admin only
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Exam addExam(@RequestBody Exam exam) {
        return examService.addExam(exam);
    }

    // Get all exams
    @GetMapping
    public List<Exam> getAllExams() {
        return examService.getAllExams();
    }

    // Get exams by category
    @GetMapping("/category/{categoryId}")
    public List<Exam> getExamsByCategory(
            @PathVariable Long categoryId) {
        return examService.getExamsByCategory(categoryId);
    }

    // Search exams
    @GetMapping("/search")
    public List<Exam> searchExams(@RequestParam String keyword) {
        return examService.searchExams(keyword);
    }

    // Update an existing exam - Admin only
    @PutMapping("/{examId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Exam updateExam(
            @PathVariable Long examId,
            @RequestBody Exam exam) {
        return examService.updateExam(examId, exam);
    }
}
