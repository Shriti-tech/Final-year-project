package com.smartcampus.controller;

import com.smartcampus.dto.mark.MarkRequest;
import com.smartcampus.dto.mark.MarkResponse;
import com.smartcampus.service.MarkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
public class MarkController {

    private final MarkService markService;

    public MarkController(MarkService markService) {
        this.markService = markService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @PostMapping
    public ResponseEntity<MarkResponse> record(@Valid @RequestBody MarkRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(markService.record(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<MarkResponse>> findAll() {
        return ResponseEntity.ok(markService.findAll());
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<MarkResponse>> findByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(markService.findByStudent(studentId));
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/student/me")
    public ResponseEntity<List<MarkResponse>> currentStudentMarks() {
        return ResponseEntity.ok(markService.findCurrentStudentMarks());
    }
}
