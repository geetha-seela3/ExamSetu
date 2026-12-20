
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.entity.ExamCategory;
import com.example.examsetu_backend.entity.User;
import com.example.examsetu_backend.repository.ExamCategoryRepository;
import com.example.examsetu_backend.repository.ExamRepository;
import com.example.examsetu_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExamCategoryService {

    private final ExamCategoryRepository categoryRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;

    public ExamCategoryService(
            ExamCategoryRepository categoryRepository,
            ExamRepository examRepository,
            UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.examRepository = examRepository;
        this.userRepository = userRepository;
    }

    public boolean isAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return "ADMIN".equalsIgnoreCase(user.getRole());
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
