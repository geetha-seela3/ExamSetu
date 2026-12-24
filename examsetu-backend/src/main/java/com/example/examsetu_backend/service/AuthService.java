
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.dto.LoginRequest;
import com.example.examsetu_backend.dto.RegisterRequest;
import com.example.examsetu_backend.entity.User;
import com.example.examsetu_backend.entity.UserProfile;
import com.example.examsetu_backend.repository.UserRepository;
import com.example.examsetu_backend.repository.UserProfileRepository;
import com.example.examsetu_backend.security.JwtService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final JwtService jwtService;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public AuthService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.jwtService = jwtService;
    }

    public Map<String, Object> login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Email not registered"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new RuntimeException("Invalid password");
        }

        // Create Spring Security user details
        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_" + user.getRole())
                        .build();

        // Generate JWT token
        String token = jwtService.generateToken(userDetails);

        // Return existing response fields along with JWT
        return Map.of(
                "message", "Login successful",
                "userId", user.getId(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "token", token
        );
    }

    @Transactional
    public String register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Create user account
        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("STUDENT");

        userRepository.save(user);

        // Create student profile
        UserProfile profile = new UserProfile();

        profile.setUser(user);

        if (request.getDateOfBirth() != null &&
                !request.getDateOfBirth().isBlank()) {

            profile.setDateOfBirth(
                    LocalDate.parse(request.getDateOfBirth())
            );
        }

        profile.setQualification(request.getQualification());
        profile.setEngineeringBranch(request.getEngineeringBranch());
        profile.setGraduationYear(request.getGraduationYear());
        profile.setCategory(request.getCategory());
        profile.setState(request.getState());
        profile.setNationality(request.getNationality());

        profileRepository.save(profile);

        return "Registration successful";
    }
}
