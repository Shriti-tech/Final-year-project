package com.smartcampus.service;

import com.smartcampus.dto.admin.ExamMonitorResponse;
import com.smartcampus.dto.exam.ExamRequest;
import com.smartcampus.dto.exam.ExamResponse;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Department;
import com.smartcampus.entity.Exam;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.Student;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.CourseRepository;
import com.smartcampus.repository.ExamRepository;
import com.smartcampus.repository.MarkRepository;
import com.smartcampus.repository.QuestionPaperRepository;
import com.smartcampus.repository.SubmissionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final CourseRepository courseRepository;
    private final DepartmentService departmentService;
    private final StudentService studentService;
    private final FacultyService facultyService;
    private final MarkRepository markRepository;
    private final QuestionPaperRepository questionPaperRepository;
    private final SubmissionRepository submissionRepository;
    private final AuditLogService auditLogService;

    public ExamService(ExamRepository examRepository,
                       CourseRepository courseRepository,
                       DepartmentService departmentService,
                       StudentService studentService,
                       FacultyService facultyService,
                       MarkRepository markRepository,
                       QuestionPaperRepository questionPaperRepository,
                       SubmissionRepository submissionRepository,
                       AuditLogService auditLogService) {
        this.examRepository = examRepository;
        this.courseRepository = courseRepository;
        this.departmentService = departmentService;
        this.studentService = studentService;
        this.facultyService = facultyService;
        this.markRepository = markRepository;
        this.questionPaperRepository = questionPaperRepository;
        this.submissionRepository = submissionRepository;
        this.auditLogService = auditLogService;
    }

    public ExamResponse create(ExamRequest request) {
        Department department = departmentService.getEntity(request.departmentId());
        Course representativeCourse = findRepresentativeCourse(department.getId());

        Exam exam = new Exam();
        exam.setDepartment(department);
        exam.setCourse(representativeCourse);
        exam.setAssignedFaculty(representativeCourse.getFaculty());
        exam.setExamName(request.examName().trim());
        exam.setExamDate(request.examDate());
        exam.setStartTime(LocalTime.of(9, 0));
        exam.setEndTime(LocalTime.of(12, 0));
        exam.setRoomNumber("TBD");
        exam.setDescription("Department-level exam workflow");
        exam.setStatus(request.status());
        exam.setAnswerSheetUploaded(false);

        Exam saved = examRepository.save(exam);
        auditLogService.log("CREATED_EXAM", "EXAM", saved.getId(), saved.getExamName() + " for " + department.getName());
        return toResponse(saved);
    }

    public List<ExamResponse> findAll() {
        return examRepository.findAllByOrderByExamDateAsc().stream().map(this::toResponse).toList();
    }

    public List<ExamMonitorResponse> monitoringView() {
        return examRepository.findAllByOrderByExamDateAsc().stream().map(exam -> {
            long questionPaperCount = questionPaperRepository.findByExam_Department_IdOrderByUploadedAtDesc(exam.getDepartment().getId()).stream()
                    .filter(item -> item.getExam().getId().equals(exam.getId()))
                    .count();
            long submissionCount = submissionRepository.findAll().stream()
                    .filter(item -> item.getExam().getId().equals(exam.getId()))
                    .count();
            long evaluatedCount = submissionRepository.findAll().stream()
                    .filter(item -> item.getExam().getId().equals(exam.getId()) && item.getStatus().name().equals("EVALUATED"))
                    .count();
            return new ExamMonitorResponse(
                    exam.getId(),
                    exam.getExamName(),
                    exam.getDepartment().getId(),
                    exam.getDepartment().getName(),
                    exam.getExamDate(),
                    exam.getStatus(),
                    questionPaperCount,
                    submissionCount,
                    evaluatedCount,
                    Math.max(submissionCount - evaluatedCount, 0)
            );
        }).toList();
    }

    public List<ExamResponse> findForCurrentFacultyDepartment() {
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        return examRepository.findByDepartment_IdOrderByExamDateAsc(faculty.getDepartment().getId()).stream().map(this::toResponse).toList();
    }

    public List<ExamResponse> findForCurrentStudent() {
        Student student = studentService.getCurrentStudentEntity();
        return examRepository.findByDepartment_IdOrderByExamDateAsc(student.getDepartment().getId()).stream().map(this::toResponse).toList();
    }

    public List<ExamResponse> findUpcomingForCurrentStudent() {
        return findUpcomingEntitiesForStudent(studentService.getCurrentStudentEntity()).stream().map(this::toResponse).toList();
    }

    public List<Exam> findUpcomingEntitiesForStudent(Student student) {
        return examRepository.findByDepartment_IdAndExamDateGreaterThanEqualOrderByExamDateAsc(student.getDepartment().getId(), LocalDate.now());
    }

    public ExamResponse update(Long id, ExamRequest request) {
        Exam exam = getEntity(id);
        Department department = departmentService.getEntity(request.departmentId());
        Course representativeCourse = findRepresentativeCourse(department.getId());

        exam.setDepartment(department);
        exam.setCourse(representativeCourse);
        exam.setAssignedFaculty(representativeCourse.getFaculty());
        exam.setExamName(request.examName().trim());
        exam.setExamDate(request.examDate());
        exam.setStatus(request.status());

        Exam saved = examRepository.save(exam);
        auditLogService.log("UPDATED_EXAM", "EXAM", saved.getId(), saved.getExamName());
        return toResponse(saved);
    }

    public void delete(Long id) {
        Exam exam = getEntity(id);
        examRepository.delete(exam);
        auditLogService.log("DELETED_EXAM", "EXAM", id, exam.getExamName());
    }

    public Exam getEntity(Long id) {
        return examRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
    }

    public boolean isQuestionPaperVisibleToStudents(Exam exam) {
        return !LocalDate.now().isBefore(exam.getExamDate());
    }

    private Course findRepresentativeCourse(Long departmentId) {
        return courseRepository.findByDepartment_Id(departmentId).stream().findFirst()
                .orElseThrow(() -> new BadRequestException("Create at least one course in the department before creating an exam"));
    }

    private ExamResponse toResponse(Exam exam) {
        return new ExamResponse(
                exam.getId(),
                exam.getDepartment().getId(),
                exam.getDepartment().getName(),
                exam.getExamName(),
                exam.getExamDate(),
                exam.getStatus()
        );
    }
}
