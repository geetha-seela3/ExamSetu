package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.SavedExam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavedExamRepository extends JpaRepository<SavedExam, Long> {

    List<SavedExam> findByUserId(Long userId);

    boolean existsByUserIdAndExamId(Long userId, Long examId);

    void deleteByUserIdAndExamId(Long userId, Long examId);
}