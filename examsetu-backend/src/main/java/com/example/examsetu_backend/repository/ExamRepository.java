package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.Exam;
import com.example.examsetu_backend.entity.ExamCategory;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findByCategory(ExamCategory category);

    List<Exam> findByExamNameContainingIgnoreCase(String examName);

    List<Exam> findByOrganizationContainingIgnoreCase(String organization);
}