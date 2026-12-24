
package com.example.examsetu_backend.controller;

import com.example.examsetu_backend.entity.UserProfile;
import com.example.examsetu_backend.dto.ProfileRequest;
import com.example.examsetu_backend.service.ProfileService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://examsetu-frontend.vercel.app"
})
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @PostMapping("/{email}")
    public String saveProfile(
            @PathVariable String email,
            @RequestBody ProfileRequest request) {

        return profileService.saveProfile(email, request);
    }

    @GetMapping("/{email}")
    public UserProfile getProfile(@PathVariable String email) {
        return profileService.getProfile(email);
    }
}
