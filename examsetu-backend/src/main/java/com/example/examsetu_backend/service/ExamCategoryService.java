package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.ExamCategory;
import com.example.examsetu_backend.repository.ExamCategoryRepository;
import com.example.examsetu_backend.repository.ExamRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamCategoryService {

    private final ExamCategoryRepository categoryRepository;
    private final ExamRepository examRepository;

    public ExamCategoryService(
            ExamCategoryRepository categoryRepository,
            ExamRepository examRepository) {

        this.categoryRepository = categoryRepository;
        this.examRepository = examRepository;
    }

    public ExamCategory addCategory(ExamCategory category) {
        if (categoryRepository.existsByName(category.getName())) {
            throw new RuntimeException("Category already exists");
        }

        return categoryRepository.save(category);
    }

    public List<ExamCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public String deleteCategory(Long categoryId) {
        ExamCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (!examRepository.findByCategory(category).isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete this category because exams are linked to it."
            );
        }

        categoryRepository.delete(category);

        return "Category deleted successfully";
    }
}