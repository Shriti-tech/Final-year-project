package com.smartcampus.repository;

import com.smartcampus.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByCourseCode(String courseCode);
    List<Course> findByFaculty_Id(Long facultyId);
    List<Course> findByDepartment_Id(Long departmentId);
}
