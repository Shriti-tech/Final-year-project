package com.smartcampus.repository;

import com.smartcampus.entity.Mark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByStudent_Id(Long studentId);
    List<Mark> findByCourse_Id(Long courseId);
}
