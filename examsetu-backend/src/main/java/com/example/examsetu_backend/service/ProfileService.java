
package com.example.examsetu_backend.service;

import com.example.examsetu_backend.dto.ProfileRequest;
import com.example.examsetu_backend.entity.User;
import com.example.examsetu_backend.entity.UserProfile;
import com.example.examsetu_backend.repository.UserRepository;
import com.example.examsetu_backend.repository.UserProfileRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;

    public ProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    public String saveProfile(String email, ProfileRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                    )
                );

        UserProfile profile = profileRepository.findByUser(user)
                .orElse(new UserProfile());

        profile.setUser(user);
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setQualification(request.getQualification());
        profile.setEngineeringBranch(request.getEngineeringBranch());
        profile.setGraduationYear(request.getGraduationYear());
        profile.setCategory(request.getCategory());
        profile.setState(request.getState());
        profile.setNationality(request.getNationality());

        profileRepository.save(profile);

        return "Profile saved successfully";
    }

    public UserProfile getProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                    )
                );

        return profileRepository.findByUser(user)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profile not found"
                    )
                );
    }
}
