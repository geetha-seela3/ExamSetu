
package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.ExamApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamApplicationRepository extends JpaRepository<ExamApplication, Long> {

    List<ExamApplication> findByNotificationId(Long notificationId);

    List<ExamApplication> findByApplicationStatusIgnoreCase(String applicationStatus);

    List<ExamApplication> findByUserId(Long userId);

    List<ExamApplication> findByUserIdAndNotificationId(Long userId, Long notificationId);
}
