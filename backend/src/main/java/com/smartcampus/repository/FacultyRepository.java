package com.smartcampus.repository;

import com.smartcampus.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUser_Id(Long userId);
    boolean existsByEmployeeCode(String employeeCode);
    List<Faculty> findByDepartment_Id(Long departmentId);
}
