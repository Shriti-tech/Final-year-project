package com.smartcampus.service;

import com.smartcampus.dto.complaint.ComplaintRequest;
import com.smartcampus.dto.complaint.ComplaintResponse;
import com.smartcampus.dto.complaint.ComplaintResponseRequest;
import com.smartcampus.entity.Complaint;
import com.smartcampus.entity.Student;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final StudentService studentService;
    private final AuditLogService auditLogService;

    public ComplaintService(ComplaintRepository complaintRepository,
                            StudentService studentService,
                            AuditLogService auditLogService) {
        this.complaintRepository = complaintRepository;
        this.studentService = studentService;
        this.auditLogService = auditLogService;
    }

    public ComplaintResponse create(ComplaintRequest request) {
        Student student = studentService.getCurrentStudentEntity();
        Complaint complaint = new Complaint();
        complaint.setStudent(student);
        complaint.setSubject(request.subject().trim());
        complaint.setMessage(request.message().trim());
        complaint.setCreatedAt(LocalDateTime.now());
        complaint.setUpdatedAt(LocalDateTime.now());
        Complaint saved = complaintRepository.save(complaint);
        auditLogService.log("SUBMITTED_COMPLAINT", "COMPLAINT", saved.getId(), saved.getSubject());
        return toResponse(saved);
    }

    public List<ComplaintResponse> findAll() {
        return complaintRepository.findAllByOrderByUpdatedAtDesc().stream().map(this::toResponse).toList();
    }

    public List<ComplaintResponse> findCurrentStudentComplaints() {
        return complaintRepository.findByStudent_User_IdOrderByUpdatedAtDesc(studentService.getCurrentStudentEntity().getUser().getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ComplaintResponse respond(Long complaintId, ComplaintResponseRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        complaint.setStatus(request.status());
        complaint.setAdminResponse(request.adminResponse() == null ? null : request.adminResponse().trim());
        complaint.setUpdatedAt(LocalDateTime.now());
        Complaint saved = complaintRepository.save(complaint);
        auditLogService.log("RESPONDED_TO_COMPLAINT", "COMPLAINT", saved.getId(), saved.getStatus().name());
        return toResponse(saved);
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        return new ComplaintResponse(
                complaint.getId(),
                complaint.getStudent().getId(),
                complaint.getStudent().getUser().getName(),
                complaint.getStudent().getRollNumber(),
                complaint.getStudent().getDepartment().getName(),
                complaint.getSubject(),
                complaint.getMessage(),
                complaint.getAdminResponse(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                complaint.getUpdatedAt()
        );
    }
}
