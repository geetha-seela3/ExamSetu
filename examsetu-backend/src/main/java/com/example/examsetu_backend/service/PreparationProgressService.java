
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.PreparationProgress;
import com.example.examsetu_backend.entity.User;
import com.example.examsetu_backend.entity.Syllabus;

import com.example.examsetu_backend.repository.PreparationProgressRepository;
import com.example.examsetu_backend.repository.UserRepository;
import com.example.examsetu_backend.repository.SyllabusRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PreparationProgressService {

    private final PreparationProgressRepository progressRepository;
    private final UserRepository userRepository;
    private final SyllabusRepository syllabusRepository;

    public PreparationProgressService(
            PreparationProgressRepository progressRepository,
            UserRepository userRepository,
            SyllabusRepository syllabusRepository) {

        this.progressRepository = progressRepository;
        this.userRepository = userRepository;
        this.syllabusRepository = syllabusRepository;
    }

    // Add or update preparation progress
    public PreparationProgress updateProgress(
            Long userId, Long syllabusId, String status) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Syllabus syllabus = syllabusRepository.findById(syllabusId)
                .orElseThrow(() -> new RuntimeException("Syllabus not found"));

        if (!List.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED")
                .contains(status)) {
            throw new RuntimeException("Invalid preparation status");
        }

        PreparationProgress progress = progressRepository
                .findByUserIdAndSyllabusId(userId, syllabusId)
                .orElse(new PreparationProgress());

        progress.setUser(user);
        progress.setSyllabus(syllabus);
        progress.setStatus(status);

        return progressRepository.save(progress);
    }

    // Get all progress of a student
    public List<PreparationProgress> getProgress(Long userId) {
        return progressRepository.findByUserId(userId);
    }

    // Get progress for a particular exam
    public List<PreparationProgress> getProgressByExam(
            Long userId, Long examId) {

        return progressRepository
                .findByUserIdAndSyllabusExamId(userId, examId);
    }
}
