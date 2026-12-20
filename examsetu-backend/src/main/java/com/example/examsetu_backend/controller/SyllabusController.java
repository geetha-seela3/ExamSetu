
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.Syllabus;
import com.example.examsetu_backend.service.SyllabusService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/syllabus")
@CrossOrigin(origins = "http://localhost:5173")
public class SyllabusController {

    private final SyllabusService syllabusService;

    public SyllabusController(SyllabusService syllabusService) {
        this.syllabusService = syllabusService;
    }

    @PostMapping("/{examId}")
    public Syllabus addSyllabus(
            @PathVariable Long examId,
            @RequestParam Long userId,
            @RequestBody Syllabus syllabus) {

        if (!syllabusService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only admins can add syllabus");
        }

        return syllabusService.addSyllabus(examId, syllabus);
    }

    @GetMapping("/exam/{examId}")
    public List<Syllabus> getSyllabusByExam(@PathVariable Long examId) {
        return syllabusService.getSyllabusByExam(examId);
    }

    @PutMapping("/{syllabusId}")
    public Syllabus updateSyllabus(
            @PathVariable Long syllabusId,
            @RequestParam Long userId,
            @RequestBody Syllabus syllabus) {

        if (!syllabusService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only admins can update syllabus");
        }

        return syllabusService.updateSyllabus(syllabusId, syllabus);
    }

    @DeleteMapping("/{syllabusId}")
    public String deleteSyllabus(
            @PathVariable Long syllabusId,
            @RequestParam Long userId) {

        if (!syllabusService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only admins can delete syllabus");
        }

        syllabusService.deleteSyllabus(syllabusId);
        return "Syllabus deleted successfully";
    }
}
