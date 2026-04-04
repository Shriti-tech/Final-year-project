package com.smartcampus.controller;

import com.smartcampus.dto.complaint.ComplaintRequest;
import com.smartcampus.dto.complaint.ComplaintResponse;
import com.smartcampus.dto.complaint.ComplaintResponseRequest;
import com.smartcampus.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PreAuthorize("hasRole('STUDENT')")
    @PostMapping
    public ResponseEntity<ComplaintResponse> create(@Valid @RequestBody ComplaintRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(complaintService.create(request));
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/me")
    public ResponseEntity<List<ComplaintResponse>> currentStudentComplaints() {
        return ResponseEntity.ok(complaintService.findCurrentStudentComplaints());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> findAll() {
        return ResponseEntity.ok(complaintService.findAll());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{complaintId}")
    public ResponseEntity<ComplaintResponse> respond(@PathVariable Long complaintId,
                                                     @Valid @RequestBody ComplaintResponseRequest request) {
        return ResponseEntity.ok(complaintService.respond(complaintId, request));
    }
}
