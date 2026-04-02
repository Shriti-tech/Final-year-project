package com.smartcampus.service;

import com.smartcampus.dto.attendance.AttendanceRequest;
import com.smartcampus.dto.attendance.AttendanceResponse;
import com.smartcampus.entity.Attendance;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.Student;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.AttendanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentService studentService;
    private final CourseService courseService;
    private final FacultyService facultyService;
    private final CurrentUserService currentUserService;

    public AttendanceService(AttendanceRepository attendanceRepository,
                             StudentService studentService,
                             CourseService courseService,
                             FacultyService facultyService,
                             CurrentUserService currentUserService) {
        this.attendanceRepository = attendanceRepository;
        this.studentService = studentService;
        this.courseService = courseService;
        this.facultyService = facultyService;
        this.currentUserService = currentUserService;
    }

    public AttendanceResponse record(AttendanceRequest request) {
        Course course = courseService.getEntity(request.courseId());
        Student student = studentService.getEntity(request.studentId());
        authorizeCourseAction(course);

        Attendance attendance = new Attendance();
        attendance.setCourse(course);
        attendance.setStudent(student);
        attendance.setAttendanceDate(request.attendanceDate());
        attendance.setPresent(request.present());
        return toResponse(attendanceRepository.save(attendance));
    }

    public List<AttendanceResponse> findAll() {
        return attendanceRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<AttendanceResponse> findByStudent(Long studentId) {
        return attendanceRepository.findByStudent_Id(studentId).stream().map(this::toResponse).toList();
    }

    public List<AttendanceResponse> findCurrentStudentAttendance() {
        Student student = studentService.getCurrentStudentEntity();
        return findByStudent(student.getId());
    }

    public List<AttendanceResponse> findByCourse(Long courseId) {
        return attendanceRepository.findByCourse_Id(courseId).stream().map(this::toResponse).toList();
    }

    private void authorizeCourseAction(Course course) {
        if (currentUserService.isAdmin()) {
            return;
        }
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        if (course.getFaculty() == null || !course.getFaculty().getId().equals(faculty.getId())) {
            throw new BadRequestException("You can manage attendance only for assigned courses");
        }
    }

    private AttendanceResponse toResponse(Attendance attendance) {
        return new AttendanceResponse(
                attendance.getId(),
                attendance.getStudent().getId(),
                attendance.getStudent().getUser().getName(),
                attendance.getCourse().getId(),
                attendance.getCourse().getCourseCode(),
                attendance.getCourse().getTitle(),
                attendance.getAttendanceDate(),
                attendance.getPresent()
        );
    }
}
