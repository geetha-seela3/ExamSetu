
package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.TopicProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TopicProgressRepository
        extends JpaRepository<TopicProgress, Long> {

    List<TopicProgress> findByUserId(Long userId);

    Optional<TopicProgress> findByUserIdAndTopicId(
            Long userId, Long topicId);

    List<TopicProgress> findByUserIdAndTopicSyllabusId(
            Long userId, Long syllabusId);

    List<TopicProgress> findByTopicId(Long topicId);
}
