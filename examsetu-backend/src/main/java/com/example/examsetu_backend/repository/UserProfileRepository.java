package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.UserProfile;
import com.example.examsetu_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {

    Optional<UserProfile> findByUser(User user);
}