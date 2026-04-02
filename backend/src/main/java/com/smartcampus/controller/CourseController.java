package com.smartcampus.controller;

import com.smartcampus.dto.course.CourseRequest;
import com.smartcampus.dto.course.CourseResponse;
import com.smartcampus.service.CourseService;
import com.smartcampus.service.FacultyService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;
    private final FacultyService facultyService;

    public CourseController(CourseService courseService, FacultyService facultyService) {
        this.courseService = courseService;
        this.facultyService = facultyService;
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> findAll() {
        return ResponseEntity.ok(courseService.findAll());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<CourseResponse> create(@Valid @RequestBody CourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.create(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<CourseResponse> update(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(courseService.update(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{courseId}/assign-faculty")
    public ResponseEntity<CourseResponse> assignFaculty(@PathVariable Long courseId, @RequestParam(required = false) Long facultyId) {
        return ResponseEntity.ok(courseService.assignFaculty(courseId, facultyId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        courseService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('FACULTY')")
    @GetMapping("/faculty/me")
    public ResponseEntity<List<CourseResponse>> currentFacultyCourses() {
        return ResponseEntity.ok(courseService.findByCurrentFaculty(facultyService.getCurrentFacultyEntity()));
    }
}
