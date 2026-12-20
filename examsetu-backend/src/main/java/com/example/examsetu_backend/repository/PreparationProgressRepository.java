package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.PreparationProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PreparationProgressRepository extends JpaRepository<PreparationProgress, Long> {

    List<PreparationProgress> findByUserId(Long userId);

    List<PreparationProgress> findByUserIdAndSyllabusExamId(Long userId, Long examId);

    Optional<PreparationProgress> findByUserIdAndSyllabusId(Long userId, Long syllabusId);
}