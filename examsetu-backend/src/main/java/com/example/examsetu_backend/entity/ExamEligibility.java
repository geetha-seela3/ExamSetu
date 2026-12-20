package com.example.examsetu_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "exam_eligibility")
public class ExamEligibility {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String qualification;

    private String eligibleBranches;

    private Integer minimumAge;

    private Integer maximumAge;

    private String nationality;

    @Column(length = 1000)
    private String additionalConditions;

    @ManyToOne
    @JoinColumn(name = "notification_id", nullable = false)
    private ExamNotification notification;

    public ExamEligibility() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getNationality() {
        return nationality;
    }

    public void setNationality(String nationality) {
        this.nationality = nationality;
    }

    public String getAdditionalConditions() {
        return additionalConditions;
    }

    public void setAdditionalConditions(String additionalConditions) {
        this.additionalConditions = additionalConditions;
    }

    public ExamNotification getNotification() {
        return notification;
    }

    public void setNotification(ExamNotification notification) {
        this.notification = notification;
    }

    // Generate getters and setters using VS Code
}