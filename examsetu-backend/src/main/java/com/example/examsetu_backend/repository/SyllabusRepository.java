package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.Syllabus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SyllabusRepository extends JpaRepository<Syllabus, Long> {

    List<Syllabus> findByExamId(Long examId);
}