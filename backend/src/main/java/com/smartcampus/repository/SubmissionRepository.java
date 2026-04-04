package com.smartcampus.repository;

import com.smartcampus.entity.Submission;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    @Override
    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    List<Submission> findAll();

    @Override
    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    Optional<Submission> findById(Long id);

    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    List<Submission> findByStudent_IdOrderBySubmittedAtDesc(Long studentId);

    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    List<Submission> findByFaculty_IdAndExam_IdOrderBySubmittedAtDesc(Long facultyId, Long examId);

    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    List<Submission> findByFaculty_IdOrderBySubmittedAtDesc(Long facultyId);

    @EntityGraph(attributePaths = {"student", "student.user", "exam", "exam.department", "course", "faculty", "faculty.user"})
    Optional<Submission> findByStudent_IdAndExam_IdAndCourse_Id(Long studentId, Long examId, Long courseId);
}
