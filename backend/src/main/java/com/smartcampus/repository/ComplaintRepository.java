package com.smartcampus.repository;

import com.smartcampus.entity.Complaint;
import com.smartcampus.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    @Override
    @EntityGraph(attributePaths = {"student", "student.user", "student.department"})
    Optional<Complaint> findById(Long id);

    @EntityGraph(attributePaths = {"student", "student.user", "student.department"})
    List<Complaint> findAllByOrderByUpdatedAtDesc();

    @EntityGraph(attributePaths = {"student", "student.user", "student.department"})
    List<Complaint> findByStudent_User_IdOrderByUpdatedAtDesc(Long userId);

    long countByStatus(ComplaintStatus status);
}
