package com.smartcampus.controller;

import com.smartcampus.dto.exam.ExamRequest;
import com.smartcampus.dto.exam.ExamResponse;
import com.smartcampus.service.ExamService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ExamResponse> create(@Valid @RequestBody ExamRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examService.create(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<ExamResponse>> findAll() {
        return ResponseEntity.ok(examService.findAll());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ExamResponse> update(@PathVariable Long id, @Valid @RequestBody ExamRequest request) {
        return ResponseEntity.ok(examService.update(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        examService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('FACULTY')")
    @GetMapping("/faculty/me")
    public ResponseEntity<List<ExamResponse>> findForCurrentFacultyDepartment() {
        return ResponseEntity.ok(examService.findForCurrentFacultyDepartment());
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/student/me")
    public ResponseEntity<List<ExamResponse>> findForCurrentStudent() {
        return ResponseEntity.ok(examService.findForCurrentStudent());
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/student/me/upcoming")
    public ResponseEntity<List<ExamResponse>> findUpcomingForCurrentStudent() {
        return ResponseEntity.ok(examService.findUpcomingForCurrentStudent());
    }
}
