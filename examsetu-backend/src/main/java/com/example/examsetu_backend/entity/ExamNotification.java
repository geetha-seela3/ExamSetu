package com.example.examsetu_backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "exam_notifications")
public class ExamNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String notificationTitle;

    private String notificationNumber;

    private LocalDate releaseDate;

    private LocalDate applicationStartDate;

    private LocalDate applicationEndDate;

    private LocalDate examDate;

    private String notificationPdfLink;

    private String applicationLink;

    private String status;

    @ManyToOne
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    public ExamNotification() {
    }
    public Exam getExam() {
    return exam;
    }

    public void setExam(Exam exam) {
        this.exam = exam;
    }
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getNotificationTitle() {
        return notificationTitle;
    }

    public void setNotificationTitle(String notificationTitle) {
        this.notificationTitle = notificationTitle;
    }
    
    public String getNotificationNumber() {
        return notificationNumber;
    }
    public void setNotificationNumber(String notificationNumber) {
        this.notificationNumber = notificationNumber;
    }
    public LocalDate getReleaseDate() {
        return releaseDate;
    }
    public void setReleaseDate(LocalDate releaseDate) {
        this.releaseDate = releaseDate;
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
    public LocalDate getExamDate() {
        return examDate;
    }
    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }
    public String getNotificationPdfLink() {
        return notificationPdfLink;
    }
    public void setNotificationPdfLink(String notificationPdfLink) {
        this.notificationPdfLink = notificationPdfLink;
    }
    public String getApplicationLink() {
        return applicationLink;
    }
    public void setApplicationLink(String applicationLink) {
        this.applicationLink = applicationLink;
    }
    public String getStatus() {
        return status;
    }
    public void setStatus(String status) {
        this.status = status;
    }

    // Generate getters and setters using VS Code:
    // Right-click → Source Action → Generate Getters and Setters
}