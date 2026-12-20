
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.SavedExam;
import com.example.examsetu_backend.entity.Exam;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.SavedExamRepository;
import com.example.examsetu_backend.repository.ExamRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SavedExamService {

    private final SavedExamRepository savedExamRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;

    public SavedExamService(
            SavedExamRepository savedExamRepository,
            ExamRepository examRepository,
            UserRepository userRepository) {

        this.savedExamRepository = savedExamRepository;
        this.examRepository = examRepository;
        this.userRepository = userRepository;
    }

    // Save an exam for a student
    public SavedExam saveExam(Long userId, Long examId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        if (savedExamRepository.existsByUserIdAndExamId(userId, examId)) {
            throw new RuntimeException("Exam already saved");
        }

        SavedExam savedExam = new SavedExam();
        savedExam.setUser(user);
        savedExam.setExam(exam);

        return savedExamRepository.save(savedExam);
    }

    // Get all saved exams of a student
    public List<SavedExam> getSavedExams(Long userId) {

        return savedExamRepository.findByUserId(userId);
    }

    // Remove a saved exam
    @Transactional
    public void removeSavedExam(Long userId, Long examId) {

        if (!savedExamRepository.existsByUserIdAndExamId(userId, examId)) {
            throw new RuntimeException("Saved exam not found");
        }

        savedExamRepository.deleteByUserIdAndExamId(userId, examId);
    }
}
