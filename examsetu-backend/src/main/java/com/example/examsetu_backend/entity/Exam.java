package com.example.examsetu_backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "exams")
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String examName;

    private String organization;

    private String qualification;

    private String eligibleBranches;

    private Integer minimumAge;

    private Integer maximumAge;

    private LocalDate notificationDate;

    private LocalDate applicationStartDate;

    private LocalDate applicationEndDate;

    private String officialWebsite;

    private String notificationLink;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private ExamCategory category;

    public Exam() {
    }
    public ExamCategory getCategory() {
    return category;
    }

    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getExamName() {
        return examName;
    }
    public void setExamName(String examName) {
        this.examName = examName;
    }
    public String getOrganization() {
        return organization;
    }
    public void setOrganization(String organization) {
        this.organization = organization;
    }
    public String getQualification() {
        return qualification;
    }
    public void setQualification(String qualification) {
        this.qualification = qualification;
    }
    public String getEligibleBranches() {
        return eligibleBranches;
    }
    public void setEligibleBranches(String eligibleBranches) {
        this.eligibleBranches = eligibleBranches;
    }
    public Integer getMinimumAge() {
        return minimumAge;
    }
    public void setMinimumAge(Integer minimumAge) {
        this.minimumAge = minimumAge;
    }
    public Integer getMaximumAge() {
        return maximumAge;
    }
    public void setMaximumAge(Integer maximumAge) {
        this.maximumAge = maximumAge;
    }
    public LocalDate getNotificationDate() {
        return notificationDate;
    }
    public void setNotificationDate(LocalDate notificationDate) {
        this.notificationDate = notificationDate;
    }
    public LocalDate getApplicationStartDate() {
        return applicationStartDate;
    }
    public void setApplicationStartDate(LocalDate applicationStartDate) {
        this.applicationStartDate = applicationStartDate;
    }
    public LocalDate getApplicationEndDate() {
        return applicationEndDate;
    }
    public void setApplicationEndDate(LocalDate applicationEndDate) {
        this.applicationEndDate = applicationEndDate;
    }
    public String getOfficialWebsite() {
        return officialWebsite;
    }
    public void setOfficialWebsite(String officialWebsite) {
        this.officialWebsite = officialWebsite;
    }
    public String getNotificationLink() {
        return notificationLink;
    }
    public void setNotificationLink(String notificationLink) {
        this.notificationLink = notificationLink;
    }
    public void setCategory(ExamCategory category) {
        this.category = category;
    }
    // Generate getters and setters using VS Code:
    // Right-click → Source Action → Generate Getters and Setters
}