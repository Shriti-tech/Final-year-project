package com.smartcampus.repository;

import com.smartcampus.entity.Exam;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    @Override
    @EntityGraph(attributePaths = {"department", "course", "course.department", "assignedFaculty", "assignedFaculty.user"})
    List<Exam> findAll();

    @Override
    @EntityGraph(attributePaths = {"department", "course", "course.department", "assignedFaculty", "assignedFaculty.user"})
    Optional<Exam> findById(Long id);

    @EntityGraph(attributePaths = {"department", "course", "course.department", "assignedFaculty", "assignedFaculty.user"})
    List<Exam> findAllByOrderByExamDateAsc();

    @EntityGraph(attributePaths = {"department", "course", "course.department", "assignedFaculty", "assignedFaculty.user"})
    List<Exam> findByDepartment_IdOrderByExamDateAsc(Long departmentId);

    @EntityGraph(attributePaths = {"department", "course", "course.department", "assignedFaculty", "assignedFaculty.user"})
    List<Exam> findByDepartment_IdAndExamDateGreaterThanEqualOrderByExamDateAsc(Long departmentId, LocalDate examDate);
}
