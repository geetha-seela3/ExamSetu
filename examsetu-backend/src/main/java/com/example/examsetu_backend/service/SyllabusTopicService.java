
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.Syllabus;
import com.example.examsetu_backend.entity.SyllabusTopic;
import com.example.examsetu_backend.entity.TopicProgress;
import com.example.examsetu_backend.entity.User;

import com.example.examsetu_backend.repository.SyllabusRepository;
import com.example.examsetu_backend.repository.SyllabusTopicRepository;
import com.example.examsetu_backend.repository.TopicProgressRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SyllabusTopicService {

    private final SyllabusTopicRepository topicRepository;
    private final SyllabusRepository syllabusRepository;
    private final TopicProgressRepository topicProgressRepository;
    private final UserRepository userRepository;

    public SyllabusTopicService(
            SyllabusTopicRepository topicRepository,
            SyllabusRepository syllabusRepository,
            TopicProgressRepository topicProgressRepository,
            UserRepository userRepository) {

        this.topicRepository = topicRepository;
        this.syllabusRepository = syllabusRepository;
        this.topicProgressRepository = topicProgressRepository;
        this.userRepository = userRepository;
    }

    // Add topic
    public SyllabusTopic addTopic(Long syllabusId, String topicName) {

        Syllabus syllabus = syllabusRepository.findById(syllabusId)
                .orElseThrow(() -> new RuntimeException("Syllabus not found"));

        SyllabusTopic topic = new SyllabusTopic();
        topic.setTopicName(topicName);
        topic.setSyllabus(syllabus);

        return topicRepository.save(topic);
    }

    // View topics
    public List<SyllabusTopic> getTopics(Long syllabusId) {
        return topicRepository.findBySyllabusId(syllabusId);
    }

    // Update topic
    public SyllabusTopic updateTopic(Long topicId, String topicName) {

        SyllabusTopic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new RuntimeException("Topic not found"));

        topic.setTopicName(topicName);

        return topicRepository.save(topic);
    }

    // Delete topic only if no student progress exists
    public void deleteTopic(Long topicId) {

        SyllabusTopic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new RuntimeException("Topic not found"));

        List<TopicProgress> progressRecords =
                topicProgressRepository.findByTopicId(topicId);

        if (!progressRecords.isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete this topic because students have progress records for it.");
        }

        topicRepository.delete(topic);
    }

    // Check admin
    public boolean isAdmin(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "ADMIN".equalsIgnoreCase(user.getRole());
    }
}
