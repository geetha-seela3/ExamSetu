package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.ExamCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ExamCategoryRepository
        extends JpaRepository<ExamCategory, Long> {

    Optional<ExamCategory> findByName(String name);

    boolean existsByName(String name);
}