
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.Exam;
import com.example.examsetu_backend.entity.ExamCategory;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.ExamRepository;
import com.example.examsetu_backend.repository.ExamCategoryRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final ExamCategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public ExamService(
            ExamRepository examRepository,
            ExamCategoryRepository categoryRepository,
            UserRepository userRepository) {

        this.examRepository = examRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    // Check admin role
    public boolean isAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "ADMIN".equalsIgnoreCase(user.getRole());
    }

    // Add a new exam
    public Exam addExam(Exam exam) {
        validateAndSetCategory(exam);
        return examRepository.save(exam);
    }

    // Update an existing exam
    public Exam updateExam(Long examId, Exam updatedExam) {

        Exam existingExam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        validateAndSetCategory(updatedExam);

        existingExam.setExamName(updatedExam.getExamName());
        existingExam.setOrganization(updatedExam.getOrganization());
        existingExam.setQualification(updatedExam.getQualification());
        existingExam.setEligibleBranches(updatedExam.getEligibleBranches());
        existingExam.setMinimumAge(updatedExam.getMinimumAge());
        existingExam.setMaximumAge(updatedExam.getMaximumAge());
        existingExam.setNotificationDate(updatedExam.getNotificationDate());
        existingExam.setApplicationStartDate(updatedExam.getApplicationStartDate());
        existingExam.setApplicationEndDate(updatedExam.getApplicationEndDate());
        existingExam.setOfficialWebsite(updatedExam.getOfficialWebsite());
        existingExam.setNotificationLink(updatedExam.getNotificationLink());
        existingExam.setCategory(updatedExam.getCategory());

        return examRepository.save(existingExam);
    }

    // Validate category
    private void validateAndSetCategory(Exam exam) {

        if (exam.getCategory() == null ||
                exam.getCategory().getId() == null) {
            throw new RuntimeException("Exam category is required");
        }

        ExamCategory category = categoryRepository
                .findById(exam.getCategory().getId())
                .orElseThrow(() ->
                        new RuntimeException("Category not found"));

        exam.setCategory(category);
    }

    // Get all exams
    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }

    // Get exams by category
    public List<Exam> getExamsByCategory(Long categoryId) {

        ExamCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new RuntimeException("Category not found"));

        return examRepository.findByCategory(category);
    }

    // Search exams by name
    public List<Exam> searchExams(String keyword) {
        return examRepository.findByExamNameContainingIgnoreCase(keyword);
    }
}
