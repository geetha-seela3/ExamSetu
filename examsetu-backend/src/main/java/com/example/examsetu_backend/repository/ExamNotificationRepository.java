package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.ExamNotification;
import com.example.examsetu_backend.entity.Exam;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamNotificationRepository
        extends JpaRepository<ExamNotification, Long> {

    List<ExamNotification> findByExam(Exam exam);

    List<ExamNotification> findByStatusIgnoreCase(String status);
}