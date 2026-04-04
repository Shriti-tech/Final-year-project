package com.smartcampus.controller;

import com.smartcampus.dto.workflow.QuestionPaperResponse;
import com.smartcampus.dto.workflow.SubmissionEvaluationRequest;
import com.smartcampus.dto.workflow.SubmissionResponse;
import com.smartcampus.service.ExamWorkflowService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/exam-workflow")
public class ExamWorkflowController {

    private final ExamWorkflowService examWorkflowService;

    public ExamWorkflowController(ExamWorkflowService examWorkflowService) {
        this.examWorkflowService = examWorkflowService;
    }

    @PreAuthorize("hasRole('FACULTY')")
    @PostMapping(value = "/question-papers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<QuestionPaperResponse> uploadQuestionPaper(@RequestParam Long examId,
                                                                     @RequestParam Long courseId,
                                                                     @RequestParam("questionPaper") MultipartFile questionPaper,
                                                                     @RequestParam(value = "answerKey", required = false) MultipartFile answerKey) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examWorkflowService.uploadQuestionPaper(examId, courseId, questionPaper, answerKey));
    }

    @PreAuthorize("hasRole('FACULTY')")
    @GetMapping("/question-papers/faculty/me")
    public ResponseEntity<List<QuestionPaperResponse>> questionPapersForFaculty() {
        return ResponseEntity.ok(examWorkflowService.findQuestionPapersForCurrentFaculty());
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/question-papers/student/me")
    public ResponseEntity<List<QuestionPaperResponse>> questionPapersForStudent() {
        return ResponseEntity.ok(examWorkflowService.findVisibleQuestionPapersForCurrentStudent());
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY','STUDENT')")
    @GetMapping("/question-papers/{id}/download")
    public ResponseEntity<Resource> downloadQuestionPaper(@PathVariable Long id) {
        return fileResponse(examWorkflowService.loadQuestionPaperResource(id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @GetMapping("/question-papers/{id}/answer-key")
    public ResponseEntity<Resource> downloadAnswerKey(@PathVariable Long id) {
        return fileResponse(examWorkflowService.loadAnswerKeyResource(id));
    }

    @PreAuthorize("hasRole('STUDENT')")
    @PostMapping(value = "/submissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<SubmissionResponse> submitAnswerSheet(@RequestParam Long examId,
                                                                @RequestParam Long courseId,
                                                                @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examWorkflowService.submitAnswerSheet(examId, courseId, file));
    }

    @PreAuthorize("hasRole('FACULTY')")
    @GetMapping("/submissions/faculty/me")
    public ResponseEntity<List<SubmissionResponse>> submissionsForFaculty(@RequestParam(required = false) Long examId) {
        return ResponseEntity.ok(examWorkflowService.findSubmissionsForCurrentFaculty(examId));
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/submissions/student/me")
    public ResponseEntity<List<SubmissionResponse>> submissionsForStudent() {
        return ResponseEntity.ok(examWorkflowService.findSubmissionsForCurrentStudent());
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    @PutMapping("/submissions/{id}/evaluate")
    public ResponseEntity<SubmissionResponse> evaluateSubmission(@PathVariable Long id,
                                                                 @Valid @org.springframework.web.bind.annotation.RequestBody SubmissionEvaluationRequest request) {
        return ResponseEntity.ok(examWorkflowService.evaluateSubmission(id, request));
    }

    @PreAuthorize("hasAnyRole('ADMIN','FACULTY','STUDENT')")
    @GetMapping("/submissions/{id}/download")
    public ResponseEntity<Resource> downloadSubmission(@PathVariable Long id) {
        return fileResponse(examWorkflowService.loadSubmissionResource(id));
    }

    private ResponseEntity<Resource> fileResponse(Resource resource) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
