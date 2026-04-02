package com.smartcampus.service;

import com.smartcampus.dto.user.DashboardStatsResponse;
import com.smartcampus.repository.AnnouncementRepository;
import com.smartcampus.repository.CourseRepository;
import com.smartcampus.repository.DepartmentRepository;
import com.smartcampus.repository.FacultyRepository;
import com.smartcampus.repository.StudentRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final AnnouncementRepository announcementRepository;

    public DashboardService(UserRepository userRepository,
                            StudentRepository studentRepository,
                            FacultyRepository facultyRepository,
                            DepartmentRepository departmentRepository,
                            CourseRepository courseRepository,
                            AnnouncementRepository announcementRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
        this.announcementRepository = announcementRepository;
    }

    public DashboardStatsResponse getAdminStats() {
        return new DashboardStatsResponse(
                userRepository.count(),
                studentRepository.count(),
                facultyRepository.count(),
                departmentRepository.count(),
                courseRepository.count(),
                announcementRepository.count()
        );
    }
}
