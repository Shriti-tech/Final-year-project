package com.smartcampus.repository;

import com.smartcampus.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByFaculty_Id(Long facultyId);
    List<Schedule> findByCourse_Id(Long courseId);
}
