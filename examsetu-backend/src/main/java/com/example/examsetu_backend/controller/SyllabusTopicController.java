
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.SyllabusTopic;
import com.example.examsetu_backend.service.SyllabusTopicService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/syllabus-topics")
@CrossOrigin(origins = "http://localhost:5173")
public class SyllabusTopicController {

    private final SyllabusTopicService topicService;

    public SyllabusTopicController(SyllabusTopicService topicService) {
        this.topicService = topicService;
    }

    // Add topic
    @PostMapping("/{syllabusId}")
    public SyllabusTopic addTopic(
            @PathVariable Long syllabusId,
            @RequestParam Long userId,
            @RequestBody TopicRequest request) {

        if (!topicService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only admins can add syllabus topics");
        }

        return topicService.addTopic(
                syllabusId,
                request.getTopicName());
    }

    // View topics
    @GetMapping("/subject/{syllabusId}")
    public List<SyllabusTopic> getTopics(
            @PathVariable Long syllabusId) {

        return topicService.getTopics(syllabusId);
    }

    // Edit topic
    @PutMapping("/{topicId}")
    public SyllabusTopic updateTopic(
            @PathVariable Long topicId,
            @RequestParam Long userId,
            @RequestBody TopicRequest request) {

        if (!topicService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only admins can update syllabus topics");
        }

        return topicService.updateTopic(
                topicId,
                request.getTopicName());
    }

    // Delete topic
    @DeleteMapping("/{topicId}")
    public String deleteTopic(
            @PathVariable Long topicId,
            @RequestParam Long userId) {

        if (!topicService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only admins can delete syllabus topics");
        }

        try {
            topicService.deleteTopic(topicId);
            return "Topic deleted successfully";

        } catch (RuntimeException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    e.getMessage());
        }
    }

    // Request body for topic
    public static class TopicRequest {

        private String topicName;

        public String getTopicName() {
            return topicName;
        }

        public void setTopicName(String topicName) {
            this.topicName = topicName;
        }
    }
}
