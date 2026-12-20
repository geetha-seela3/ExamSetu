package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.ExamEligibility;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamEligibilityRepository extends JpaRepository<ExamEligibility, Long> {

    List<ExamEligibility> findByNotificationId(Long notificationId);

}