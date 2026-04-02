package com.smartcampus.service;

import com.smartcampus.dto.course.CourseRequest;
import com.smartcampus.dto.course.CourseResponse;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Faculty;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final DepartmentService departmentService;
    private final FacultyService facultyService;

    public CourseService(CourseRepository courseRepository,
                         DepartmentService departmentService,
                         FacultyService facultyService) {
        this.courseRepository = courseRepository;
        this.departmentService = departmentService;
        this.facultyService = facultyService;
    }

    public CourseResponse create(CourseRequest request) {
        if (courseRepository.existsByCourseCode(request.courseCode())) {
            throw new BadRequestException("Course code already exists");
        }
        Course course = new Course();
        populate(course, request);
        return toResponse(courseRepository.save(course));
    }

    public List<CourseResponse> findAll() {
        return courseRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<CourseResponse> findByCurrentFaculty(Faculty faculty) {
        return courseRepository.findByFaculty_Id(faculty.getId()).stream().map(this::toResponse).toList();
    }

    public CourseResponse update(Long id, CourseRequest request) {
        Course course = getEntity(id);
        if (!course.getCourseCode().equalsIgnoreCase(request.courseCode()) && courseRepository.existsByCourseCode(request.courseCode())) {
            throw new BadRequestException("Course code already exists");
        }
        populate(course, request);
        return toResponse(courseRepository.save(course));
    }

    public CourseResponse assignFaculty(Long courseId, Long facultyId) {
        Course course = getEntity(courseId);
        course.setFaculty(facultyId == null ? null : facultyService.getEntity(facultyId));
        return toResponse(courseRepository.save(course));
    }

    public void delete(Long id) {
        courseRepository.delete(getEntity(id));
    }

    public Course getEntity(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
    }

    private void populate(Course course, CourseRequest request) {
        course.setCourseCode(request.courseCode().toUpperCase());
        course.setTitle(request.title());
        course.setCredits(request.credits());
        course.setDepartment(departmentService.getEntity(request.departmentId()));
        course.setFaculty(request.facultyId() == null ? null : facultyService.getEntity(request.facultyId()));
    }

    private CourseResponse toResponse(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getCourseCode(),
                course.getTitle(),
                course.getCredits(),
                course.getDepartment().getId(),
                course.getDepartment().getName(),
                course.getFaculty() == null ? null : course.getFaculty().getId(),
                course.getFaculty() == null ? null : course.getFaculty().getUser().getName()
        );
    }
}
