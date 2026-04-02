package com.smartcampus.controller;

import com.smartcampus.dto.attendance.AttendanceRequest;
import com.smartcampus.dto.attendance.AttendanceResponse;
import com.smartcampus.service.AttendanceService;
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
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @PostMapping
    public ResponseEntity<AttendanceResponse> record(@Valid @RequestBody AttendanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attendanceService.record(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<AttendanceResponse>> findAll() {
        return ResponseEntity.ok(attendanceService.findAll());
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<AttendanceResponse>> findByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(attendanceService.findByCourse(courseId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<AttendanceResponse>> findByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(attendanceService.findByStudent(studentId));
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/student/me")
    public ResponseEntity<List<AttendanceResponse>> currentStudentAttendance() {
        return ResponseEntity.ok(attendanceService.findCurrentStudentAttendance());
    }
}
