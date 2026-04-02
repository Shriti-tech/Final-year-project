package com.smartcampus.service;

import com.smartcampus.dto.mark.MarkRequest;
import com.smartcampus.dto.mark.MarkResponse;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.Mark;
import com.smartcampus.entity.Student;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.repository.MarkRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MarkService {

    private final MarkRepository markRepository;
    private final StudentService studentService;
    private final CourseService courseService;
    private final FacultyService facultyService;
    private final CurrentUserService currentUserService;

    public MarkService(MarkRepository markRepository,
                       StudentService studentService,
                       CourseService courseService,
                       FacultyService facultyService,
                       CurrentUserService currentUserService) {
        this.markRepository = markRepository;
        this.studentService = studentService;
        this.courseService = courseService;
        this.facultyService = facultyService;
        this.currentUserService = currentUserService;
    }

    public MarkResponse record(MarkRequest request) {
        if (request.score() > request.maxScore()) {
            throw new BadRequestException("Score cannot exceed maximum score");
        }
        Course course = courseService.getEntity(request.courseId());
        Student student = studentService.getEntity(request.studentId());
        authorizeCourseAction(course);

        Mark mark = new Mark();
        mark.setCourse(course);
        mark.setStudent(student);
        mark.setAssessmentName(request.assessmentName());
        mark.setScore(request.score());
        mark.setMaxScore(request.maxScore());
        mark.setGrade(request.grade().toUpperCase());
        return toResponse(markRepository.save(mark));
    }

    public List<MarkResponse> findAll() {
        return markRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<MarkResponse> findByStudent(Long studentId) {
        return markRepository.findByStudent_Id(studentId).stream().map(this::toResponse).toList();
    }

    public List<MarkResponse> findCurrentStudentMarks() {
        Student student = studentService.getCurrentStudentEntity();
        return findByStudent(student.getId());
    }

    private void authorizeCourseAction(Course course) {
        if (currentUserService.isAdmin()) {
            return;
        }
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        if (course.getFaculty() == null || !course.getFaculty().getId().equals(faculty.getId())) {
            throw new BadRequestException("You can upload marks only for assigned courses");
        }
    }

    private MarkResponse toResponse(Mark mark) {
        return new MarkResponse(
                mark.getId(),
                mark.getStudent().getId(),
                mark.getStudent().getUser().getName(),
                mark.getCourse().getId(),
                mark.getCourse().getCourseCode(),
                mark.getCourse().getTitle(),
                mark.getAssessmentName(),
                mark.getScore(),
                mark.getMaxScore(),
                mark.getGrade()
        );
    }
}
