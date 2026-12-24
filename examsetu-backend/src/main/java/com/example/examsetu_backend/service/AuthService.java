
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
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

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

    // LOGIN
    public Map<String, Object> login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not registered. Please register first."
                        )
                );

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Incorrect password. Please try again."
            );
        }

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_" + user.getRole())
                        .build();

        String token = jwtService.generateToken(userDetails);

        return Map.of(
                "message", "Login successful",
                "userId", user.getId(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "token", token
        );
    }

    // REGISTER
    @Transactional
    public String register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "User already exists. Please log in."
            );
        }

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

        return "Registration successful! Please log in.";
    }
}
