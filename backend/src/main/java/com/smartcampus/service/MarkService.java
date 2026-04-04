package com.smartcampus.service;

import com.smartcampus.dto.mark.MarkRequest;
import com.smartcampus.dto.mark.MarkResponse;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Exam;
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
    private final ExamService examService;
    private final CurrentUserService currentUserService;
    private final AuditLogService auditLogService;

    public MarkService(MarkRepository markRepository,
                       StudentService studentService,
                       CourseService courseService,
                       FacultyService facultyService,
                       ExamService examService,
                       CurrentUserService currentUserService,
                       AuditLogService auditLogService) {
        this.markRepository = markRepository;
        this.studentService = studentService;
        this.courseService = courseService;
        this.facultyService = facultyService;
        this.examService = examService;
        this.currentUserService = currentUserService;
        this.auditLogService = auditLogService;
    }

    public MarkResponse record(MarkRequest request) {
        if (request.score() > request.maxScore()) {
            throw new BadRequestException("Score cannot exceed maximum score");
        }
        Course course = courseService.getEntity(request.courseId());
        Student student = studentService.getEntity(request.studentId());
        Exam exam = request.examId() == null ? null : examService.getEntity(request.examId());
        authorizeCourseAction(course);

        Mark mark = exam == null
                ? new Mark()
                : markRepository.findByStudent_IdAndCourse_IdAndExam_Id(student.getId(), course.getId(), exam.getId()).orElseGet(Mark::new);

        mark.setCourse(course);
        mark.setStudent(student);
        mark.setExam(exam);
        mark.setAssessmentName(request.assessmentName().trim());
        mark.setScore(request.score());
        mark.setMaxScore(request.maxScore());
        mark.setGrade(request.grade().trim().toUpperCase());
        Mark saved = markRepository.save(mark);
        auditLogService.log("UPLOADED_MARKS", "MARK", saved.getId(), course.getCourseCode() + " for " + student.getRollNumber());
        return toResponse(saved);
    }

    public Mark upsertExamMark(Student student, Course course, Exam exam, Double score, Double maxScore, String grade) {
        if (score > maxScore) {
            throw new BadRequestException("Score cannot exceed maximum score");
        }
        Mark mark = markRepository.findByStudent_IdAndCourse_IdAndExam_Id(student.getId(), course.getId(), exam.getId()).orElseGet(Mark::new);
        mark.setStudent(student);
        mark.setCourse(course);
        mark.setExam(exam);
        mark.setAssessmentName(exam.getExamName());
        mark.setScore(score);
        mark.setMaxScore(maxScore);
        mark.setGrade(grade.trim().toUpperCase());
        Mark saved = markRepository.save(mark);
        auditLogService.log("EVALUATED_SUBMISSION", "MARK", saved.getId(), exam.getExamName() + " - " + student.getRollNumber());
        return saved;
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
                mark.getExam() == null ? null : mark.getExam().getId(),
                mark.getExam() == null ? null : mark.getExam().getExamName(),
                mark.getAssessmentName(),
                mark.getScore(),
                mark.getMaxScore(),
                mark.getGrade()
        );
    }
}
