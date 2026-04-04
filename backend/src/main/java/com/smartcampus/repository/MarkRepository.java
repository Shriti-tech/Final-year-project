package com.smartcampus.repository;

import com.smartcampus.entity.Mark;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    @Override
    @EntityGraph(attributePaths = {"student", "student.user", "course", "exam"})
    List<Mark> findAll();

    @EntityGraph(attributePaths = {"student", "student.user", "course", "exam"})
    List<Mark> findByStudent_Id(Long studentId);

    @EntityGraph(attributePaths = {"student", "student.user", "course", "exam"})
    List<Mark> findByCourse_Id(Long courseId);

    @EntityGraph(attributePaths = {"student", "student.user", "course", "exam"})
    List<Mark> findByExam_Id(Long examId);

    @EntityGraph(attributePaths = {"student", "student.user", "course", "exam"})
    Optional<Mark> findByStudent_IdAndCourse_IdAndExam_Id(Long studentId, Long courseId, Long examId);
}
