package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.Syllabus;
import com.example.examsetu_backend.entity.Exam;

import com.example.examsetu_backend.repository.SyllabusRepository;
import com.example.examsetu_backend.repository.ExamRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SyllabusService {

    private final SyllabusRepository syllabusRepository;
    private final ExamRepository examRepository;

    public SyllabusService(
            SyllabusRepository syllabusRepository,
            ExamRepository examRepository) {

        this.syllabusRepository = syllabusRepository;
        this.examRepository = examRepository;
    }

    public Syllabus addSyllabus(Long examId, Syllabus syllabus) {

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        syllabus.setExam(exam);

        return syllabusRepository.save(syllabus);
    }

    public List<Syllabus> getSyllabusByExam(Long examId) {
        return syllabusRepository.findByExamId(examId);
    }

    public Syllabus updateSyllabus(Long syllabusId, Syllabus updatedSyllabus) {

        Syllabus existing = syllabusRepository.findById(syllabusId)
                .orElseThrow(() -> new RuntimeException("Syllabus not found"));

        existing.setSubjectName(updatedSyllabus.getSubjectName());
        existing.setTopics(updatedSyllabus.getTopics());

        return syllabusRepository.save(existing);
    }

    public void deleteSyllabus(Long syllabusId) {

        Syllabus syllabus = syllabusRepository.findById(syllabusId)
                .orElseThrow(() -> new RuntimeException("Syllabus not found"));

        syllabusRepository.delete(syllabus);
    }
}