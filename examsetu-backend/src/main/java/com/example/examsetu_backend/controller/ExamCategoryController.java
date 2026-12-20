
package com.example.examsetu_backend.controller;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.example.examsetu_backend.entity.ExamCategory;
import com.example.examsetu_backend.service.ExamCategoryService;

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

    @PostMapping
    public ExamCategory addCategory(
            @RequestBody ExamCategory category,
            @RequestParam Long userId) {

        if (!categoryService.isAdmin(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only admins can add categories"
            );
        }

        return categoryService.addCategory(category);
    }

    @GetMapping
    public List<ExamCategory> getAllCategories() {
        return categoryService.getAllCategories();
    }
}
