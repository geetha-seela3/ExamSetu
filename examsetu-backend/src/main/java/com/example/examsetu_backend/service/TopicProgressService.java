
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.TopicProgress;
import com.example.examsetu_backend.entity.SyllabusTopic;
import com.example.examsetu_backend.entity.User;
import com.example.examsetu_backend.repository.TopicProgressRepository;
import com.example.examsetu_backend.repository.SyllabusTopicRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class TopicProgressService {

    private final TopicProgressRepository progressRepository;
    private final SyllabusTopicRepository topicRepository;
    private final UserRepository userRepository;

    public TopicProgressService(
            TopicProgressRepository progressRepository,
            SyllabusTopicRepository topicRepository,
            UserRepository userRepository) {

        this.progressRepository = progressRepository;
        this.topicRepository = topicRepository;
        this.userRepository = userRepository;
    }

    public TopicProgress updateProgress(
            Long userId, Long topicId, String status) {

        if (!List.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED")
                .contains(status)) {
            throw new RuntimeException("Invalid preparation status");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SyllabusTopic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new RuntimeException("Topic not found"));

        Optional<TopicProgress> existing =
                progressRepository.findByUserIdAndTopicId(userId, topicId);

        TopicProgress progress = existing.orElse(new TopicProgress());

        progress.setUser(user);
        progress.setTopic(topic);
        progress.setStatus(status);

        return progressRepository.save(progress);
    }

    public List<TopicProgress> getProgress(Long userId) {
        return progressRepository.findByUserId(userId);
    }

    public List<TopicProgress> getProgressBySubject(
            Long userId, Long syllabusId) {

        return progressRepository
                .findByUserIdAndTopicSyllabusId(userId, syllabusId);
    }
}
