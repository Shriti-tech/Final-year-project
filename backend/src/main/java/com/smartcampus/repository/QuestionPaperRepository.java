package com.smartcampus.repository;

import com.smartcampus.entity.QuestionPaper;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuestionPaperRepository extends JpaRepository<QuestionPaper, Long> {
    @Override
    @EntityGraph(attributePaths = {"exam", "exam.department", "course", "faculty", "faculty.user"})
    List<QuestionPaper> findAll();

    @Override
    @EntityGraph(attributePaths = {"exam", "exam.department", "course", "faculty", "faculty.user"})
    Optional<QuestionPaper> findById(Long id);

    @EntityGraph(attributePaths = {"exam", "exam.department", "course", "faculty", "faculty.user"})
    List<QuestionPaper> findByFaculty_IdOrderByUploadedAtDesc(Long facultyId);

    @EntityGraph(attributePaths = {"exam", "exam.department", "course", "faculty", "faculty.user"})
    List<QuestionPaper> findByExam_Department_IdOrderByUploadedAtDesc(Long departmentId);

    @EntityGraph(attributePaths = {"exam", "exam.department", "course", "faculty", "faculty.user"})
    Optional<QuestionPaper> findByExam_IdAndCourse_Id(Long examId, Long courseId);
}
