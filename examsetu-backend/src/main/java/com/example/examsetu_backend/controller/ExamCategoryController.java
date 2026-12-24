
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.ExamCategory;
import com.example.examsetu_backend.service.ExamCategoryService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamCategoryController {

    private final ExamCategoryService categoryService;

    public ExamCategoryController(ExamCategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // Add category - Admin only
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ExamCategory addCategory(
            @RequestBody ExamCategory category) {

        return categoryService.addCategory(category);
    }

    // Get all categories - Public to authenticated users
    @GetMapping
    public List<ExamCategory> getAllCategories() {
        return categoryService.getAllCategories();
    }
}
