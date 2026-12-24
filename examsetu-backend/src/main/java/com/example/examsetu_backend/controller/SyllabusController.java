package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.Syllabus;
import com.example.examsetu_backend.service.SyllabusService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/syllabus")
@CrossOrigin(origins = "http://localhost:5173")
public class SyllabusController {

    private final SyllabusService syllabusService;

    public SyllabusController(SyllabusService syllabusService) {
        this.syllabusService = syllabusService;
    }

    // Add syllabus - Admin only
    @PostMapping("/{examId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Syllabus addSyllabus(
            @PathVariable Long examId,
            @RequestBody Syllabus syllabus) {

        return syllabusService.addSyllabus(examId, syllabus);
    }

    // Get syllabus by exam
    @GetMapping("/exam/{examId}")
    public List<Syllabus> getSyllabusByExam(@PathVariable Long examId) {
        return syllabusService.getSyllabusByExam(examId);
    }

    // Update syllabus - Admin only
    @PutMapping("/{syllabusId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Syllabus updateSyllabus(
            @PathVariable Long syllabusId,
            @RequestBody Syllabus syllabus) {

        return syllabusService.updateSyllabus(syllabusId, syllabus);
    }

    // Delete syllabus - Admin only
    @DeleteMapping("/{syllabusId}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteSyllabus(@PathVariable Long syllabusId) {

        syllabusService.deleteSyllabus(syllabusId);
        return "Syllabus deleted successfully";
    }
}