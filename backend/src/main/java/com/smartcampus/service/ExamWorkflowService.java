package com.smartcampus.service;

import com.smartcampus.dto.workflow.QuestionPaperResponse;
import com.smartcampus.dto.workflow.SubmissionEvaluationRequest;
import com.smartcampus.dto.workflow.SubmissionResponse;
import com.smartcampus.entity.Course;
import com.smartcampus.entity.Exam;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.Mark;
import com.smartcampus.entity.QuestionPaper;
import com.smartcampus.entity.Student;
import com.smartcampus.entity.Submission;
import com.smartcampus.entity.SubmissionStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.QuestionPaperRepository;
import com.smartcampus.repository.SubmissionRepository;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExamWorkflowService {

    private final QuestionPaperRepository questionPaperRepository;
    private final SubmissionRepository submissionRepository;
    private final ExamService examService;
    private final CourseService courseService;
    private final FacultyService facultyService;
    private final StudentService studentService;
    private final MarkService markService;
    private final CurrentUserService currentUserService;
    private final ExamWorkflowFileService fileService;
    private final AuditLogService auditLogService;

    public ExamWorkflowService(QuestionPaperRepository questionPaperRepository,
                               SubmissionRepository submissionRepository,
                               ExamService examService,
                               CourseService courseService,
                               FacultyService facultyService,
                               StudentService studentService,
                               MarkService markService,
                               CurrentUserService currentUserService,
                               ExamWorkflowFileService fileService,
                               AuditLogService auditLogService) {
        this.questionPaperRepository = questionPaperRepository;
        this.submissionRepository = submissionRepository;
        this.examService = examService;
        this.courseService = courseService;
        this.facultyService = facultyService;
        this.studentService = studentService;
        this.markService = markService;
        this.currentUserService = currentUserService;
        this.fileService = fileService;
        this.auditLogService = auditLogService;
    }

    public QuestionPaperResponse uploadQuestionPaper(Long examId, Long courseId, MultipartFile questionPaperFile, MultipartFile answerKeyFile) {
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        Exam exam = examService.getEntity(examId);
        Course course = courseService.getEntity(courseId);
        validateFacultyCourse(faculty, course, exam);

        ExamWorkflowFileService.StoredExamFile storedQuestionPaper = fileService.storeQuestionPaper(questionPaperFile);
        ExamWorkflowFileService.StoredExamFile storedAnswerKey = answerKeyFile == null || answerKeyFile.isEmpty()
                ? null
                : fileService.storeAnswerKey(answerKeyFile);

        QuestionPaper questionPaper = questionPaperRepository.findByExam_IdAndCourse_Id(examId, courseId).orElseGet(QuestionPaper::new);
        questionPaper.setExam(exam);
        questionPaper.setCourse(course);
        questionPaper.setFaculty(faculty);
        questionPaper.setQuestionPaperOriginalName(storedQuestionPaper.originalName());
        questionPaper.setQuestionPaperPath(storedQuestionPaper.filePath());
        questionPaper.setAnswerKeyOriginalName(storedAnswerKey == null ? null : storedAnswerKey.originalName());
        questionPaper.setAnswerKeyPath(storedAnswerKey == null ? null : storedAnswerKey.filePath());
        questionPaper.setUploadedAt(LocalDateTime.now());

        QuestionPaper saved = questionPaperRepository.save(questionPaper);
        auditLogService.log("UPLOADED_QUESTION_PAPER", "QUESTION_PAPER", saved.getId(), exam.getExamName() + " - " + course.getCourseCode());
        return toQuestionPaperResponse(saved, false);
    }

    public List<QuestionPaperResponse> findQuestionPapersForCurrentFaculty() {
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        return questionPaperRepository.findByFaculty_IdOrderByUploadedAtDesc(faculty.getId()).stream()
                .map(item -> toQuestionPaperResponse(item, false))
                .toList();
    }

    public List<QuestionPaperResponse> findVisibleQuestionPapersForCurrentStudent() {
        Student student = studentService.getCurrentStudentEntity();
        return questionPaperRepository.findByExam_Department_IdOrderByUploadedAtDesc(student.getDepartment().getId()).stream()
                .filter(item -> examService.isQuestionPaperVisibleToStudents(item.getExam()))
                .map(item -> toQuestionPaperResponse(item, true))
                .toList();
    }

    public SubmissionResponse submitAnswerSheet(Long examId, Long courseId, MultipartFile file) {
        Student student = studentService.getCurrentStudentEntity();
        Exam exam = examService.getEntity(examId);
        Course course = courseService.getEntity(courseId);
        validateStudentSubmission(student, exam, course);

        if (submissionRepository.findByStudent_IdAndExam_IdAndCourse_Id(student.getId(), examId, courseId).isPresent()) {
            throw new BadRequestException("You have already submitted the answer sheet for this course.");
        }

        Faculty assignedFaculty = course.getFaculty();
        if (assignedFaculty == null) {
            throw new BadRequestException("No faculty is assigned to the selected course");
        }

        ExamWorkflowFileService.StoredExamFile storedSubmission = fileService.storeSubmission(file);
        Submission submission = new Submission();
        submission.setStudent(student);
        submission.setExam(exam);
        submission.setCourse(course);
        submission.setFaculty(assignedFaculty);
        submission.setOriginalFileName(storedSubmission.originalName());
        submission.setFilePath(storedSubmission.filePath());
        submission.setStatus(SubmissionStatus.SUBMITTED);
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setEvaluatedAt(null);

        Submission saved = submissionRepository.save(submission);
        auditLogService.log("SUBMITTED_ANSWER_SHEET", "SUBMISSION", saved.getId(), exam.getExamName() + " - " + student.getRollNumber());
        return toSubmissionResponse(saved);
    }

    public List<SubmissionResponse> findSubmissionsForCurrentFaculty(Long examId) {
        Faculty faculty = facultyService.getCurrentFacultyEntity();
        List<Submission> submissions = examId == null
                ? submissionRepository.findByFaculty_IdOrderBySubmittedAtDesc(faculty.getId())
                : submissionRepository.findByFaculty_IdAndExam_IdOrderBySubmittedAtDesc(faculty.getId(), examId);
        return submissions.stream().map(this::toSubmissionResponse).toList();
    }

    public List<SubmissionResponse> findSubmissionsForCurrentStudent() {
        Student student = studentService.getCurrentStudentEntity();
        return submissionRepository.findByStudent_IdOrderBySubmittedAtDesc(student.getId()).stream().map(this::toSubmissionResponse).toList();
    }

    public SubmissionResponse evaluateSubmission(Long submissionId, SubmissionEvaluationRequest request) {
        Submission submission = getSubmission(submissionId);
        if (!currentUserService.isAdmin()) {
            Faculty faculty = facultyService.getCurrentFacultyEntity();
            if (!submission.getFaculty().getId().equals(faculty.getId())) {
                throw new BadRequestException("You can evaluate only submissions assigned to you");
            }
        }

        Mark mark = markService.upsertExamMark(submission.getStudent(), submission.getCourse(), submission.getExam(), request.score(), request.maxScore(), request.grade());
        submission.setStatus(SubmissionStatus.EVALUATED);
        submission.setEvaluatedAt(LocalDateTime.now());
        Submission saved = submissionRepository.save(submission);
        auditLogService.log("CHECKED_ANSWER_SHEET", "SUBMISSION", saved.getId(), submission.getExam().getExamName() + " - " + submission.getStudent().getRollNumber());
        return toSubmissionResponse(saved, mark);
    }

    public Resource loadQuestionPaperResource(Long questionPaperId) {
        QuestionPaper questionPaper = getQuestionPaper(questionPaperId);
        enforceQuestionPaperAccess(questionPaper);
        return fileService.loadAsResource(questionPaper.getQuestionPaperPath());
    }

    public Resource loadAnswerKeyResource(Long questionPaperId) {
        QuestionPaper questionPaper = getQuestionPaper(questionPaperId);
        if (questionPaper.getAnswerKeyPath() == null) {
            throw new ResourceNotFoundException("Answer key not uploaded");
        }
        if (!currentUserService.isAdmin()) {
            Faculty faculty = facultyService.getCurrentFacultyEntity();
            if (!questionPaper.getFaculty().getId().equals(faculty.getId())) {
                throw new BadRequestException("You can access only your uploaded answer keys");
            }
        }
        return fileService.loadAsResource(questionPaper.getAnswerKeyPath());
    }

    public Resource loadSubmissionResource(Long submissionId) {
        Submission submission = getSubmission(submissionId);
        String role = currentUserService.getCurrentRole();
        if ("ADMIN".equals(role)) {
            return fileService.loadAsResource(submission.getFilePath());
        }
        if ("FACULTY".equals(role)) {
            Faculty faculty = facultyService.getCurrentFacultyEntity();
            if (!submission.getFaculty().getId().equals(faculty.getId())) {
                throw new BadRequestException("You can access only submissions assigned to you");
            }
            return fileService.loadAsResource(submission.getFilePath());
        }
        Student student = studentService.getCurrentStudentEntity();
        if (!submission.getStudent().getId().equals(student.getId())) {
            throw new BadRequestException("You can access only your own submissions");
        }
        return fileService.loadAsResource(submission.getFilePath());
    }

    private void enforceQuestionPaperAccess(QuestionPaper questionPaper) {
        String role = currentUserService.getCurrentRole();
        if ("ADMIN".equals(role)) {
            return;
        }
        if ("FACULTY".equals(role)) {
            Faculty faculty = facultyService.getCurrentFacultyEntity();
            if (!questionPaper.getFaculty().getId().equals(faculty.getId())) {
                throw new BadRequestException("You can access only your uploaded question papers");
            }
            return;
        }
        Student student = studentService.getCurrentStudentEntity();
        if (!student.getDepartment().getId().equals(questionPaper.getExam().getDepartment().getId()) || !examService.isQuestionPaperVisibleToStudents(questionPaper.getExam())) {
            throw new BadRequestException("Question paper is not available for your account yet");
        }
    }

    private void validateFacultyCourse(Faculty faculty, Course course, Exam exam) {
        if (!faculty.getDepartment().getId().equals(exam.getDepartment().getId())) {
            throw new BadRequestException("You can upload only for exams assigned to your department");
        }
        if (!course.getDepartment().getId().equals(exam.getDepartment().getId())) {
            throw new BadRequestException("Selected course does not belong to this exam department");
        }
        if (course.getFaculty() == null || !course.getFaculty().getId().equals(faculty.getId())) {
            throw new BadRequestException("You can upload only for your assigned courses");
        }
    }

    private void validateStudentSubmission(Student student, Exam exam, Course course) {
        if (!student.getDepartment().getId().equals(exam.getDepartment().getId())) {
            throw new BadRequestException("Selected exam does not belong to your department");
        }
        if (!course.getDepartment().getId().equals(student.getDepartment().getId())) {
            throw new BadRequestException("Selected course does not belong to your department");
        }
    }

    private QuestionPaper getQuestionPaper(Long id) {
        return questionPaperRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Question paper not found"));
    }

    private Submission getSubmission(Long id) {
        return submissionRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Submission not found"));
    }

    private QuestionPaperResponse toQuestionPaperResponse(QuestionPaper questionPaper, boolean visibleToStudents) {
        return new QuestionPaperResponse(
                questionPaper.getId(),
                questionPaper.getExam().getId(),
                questionPaper.getExam().getExamName(),
                questionPaper.getExam().getExamDate(),
                questionPaper.getCourse().getId(),
                questionPaper.getCourse().getCourseCode(),
                questionPaper.getCourse().getTitle(),
                questionPaper.getFaculty().getId(),
                questionPaper.getFaculty().getUser().getName(),
                questionPaper.getQuestionPaperOriginalName(),
                questionPaper.getAnswerKeyOriginalName(),
                visibleToStudents,
                questionPaper.getUploadedAt()
        );
    }

    private SubmissionResponse toSubmissionResponse(Submission submission) {
        return toSubmissionResponse(submission, null);
    }

    private SubmissionResponse toSubmissionResponse(Submission submission, Mark providedMark) {
        Mark mark = providedMark != null
                ? providedMark
                : markService.findByStudent(submission.getStudent().getId()).stream()
                        .filter(item -> item.examId() != null && item.examId().equals(submission.getExam().getId()) && item.courseId().equals(submission.getCourse().getId()))
                        .findFirst()
                        .map(item -> {
                            Mark mapped = new Mark();
                            mapped.setScore(item.score());
                            mapped.setMaxScore(item.maxScore());
                            mapped.setGrade(item.grade());
                            return mapped;
                        }).orElse(null);

        QuestionPaper questionPaper = questionPaperRepository.findByExam_IdAndCourse_Id(submission.getExam().getId(), submission.getCourse().getId()).orElse(null);
        boolean questionPaperVisible = questionPaper != null && examService.isQuestionPaperVisibleToStudents(submission.getExam());

        return new SubmissionResponse(
                submission.getId(),
                submission.getStudent().getId(),
                submission.getStudent().getUser().getName(),
                submission.getStudent().getRollNumber(),
                submission.getExam().getId(),
                submission.getExam().getExamName(),
                submission.getExam().getExamDate(),
                submission.getCourse().getId(),
                submission.getCourse().getCourseCode(),
                submission.getCourse().getTitle(),
                submission.getFaculty().getId(),
                submission.getFaculty().getUser().getName(),
                submission.getOriginalFileName(),
                submission.getStatus(),
                submission.getSubmittedAt(),
                submission.getEvaluatedAt(),
                mark == null ? null : mark.getScore(),
                mark == null ? null : mark.getMaxScore(),
                mark == null ? null : mark.getGrade(),
                questionPaper == null ? null : questionPaper.getId(),
                questionPaper == null ? null : questionPaper.getQuestionPaperOriginalName(),
                questionPaperVisible
        );
    }
}
