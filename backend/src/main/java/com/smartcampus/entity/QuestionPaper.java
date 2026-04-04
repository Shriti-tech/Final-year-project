package com.smartcampus.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "question_papers")
public class QuestionPaper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private Faculty faculty;

    @Column(nullable = false, length = 255)
    private String questionPaperOriginalName;

    @Column(nullable = false, length = 500)
    private String questionPaperPath;

    @Column(length = 255)
    private String answerKeyOriginalName;

    @Column(length = 500)
    private String answerKeyPath;

    @Column(nullable = false)
    private LocalDateTime uploadedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Exam getExam() { return exam; }
    public void setExam(Exam exam) { this.exam = exam; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public Faculty getFaculty() { return faculty; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public String getQuestionPaperOriginalName() { return questionPaperOriginalName; }
    public void setQuestionPaperOriginalName(String questionPaperOriginalName) { this.questionPaperOriginalName = questionPaperOriginalName; }
    public String getQuestionPaperPath() { return questionPaperPath; }
    public void setQuestionPaperPath(String questionPaperPath) { this.questionPaperPath = questionPaperPath; }
    public String getAnswerKeyOriginalName() { return answerKeyOriginalName; }
    public void setAnswerKeyOriginalName(String answerKeyOriginalName) { this.answerKeyOriginalName = answerKeyOriginalName; }
    public String getAnswerKeyPath() { return answerKeyPath; }
    public void setAnswerKeyPath(String answerKeyPath) { this.answerKeyPath = answerKeyPath; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
}
