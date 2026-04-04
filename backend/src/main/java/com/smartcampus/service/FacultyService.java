package com.smartcampus.service;

import com.smartcampus.dto.faculty.FacultyRequest;
import com.smartcampus.dto.faculty.FacultyResponse;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.FacultyRepository;
import com.smartcampus.repository.RoleRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final UserRepository userRepository;
    private final DepartmentService departmentService;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUserService;

    public FacultyService(FacultyRepository facultyRepository,
                          UserRepository userRepository,
                          DepartmentService departmentService,
                          RoleRepository roleRepository,
                          PasswordEncoder passwordEncoder,
                          CurrentUserService currentUserService) {
        this.facultyRepository = facultyRepository;
        this.userRepository = userRepository;
        this.departmentService = departmentService;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.currentUserService = currentUserService;
    }

    public FacultyResponse create(FacultyRequest request) {
        if (userRepository.existsByEmail(request.email())) throw new BadRequestException("Email already exists");
        if (facultyRepository.existsByEmployeeCode(request.employeeCode())) throw new BadRequestException("Employee code already exists");

        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(defaultPassword(request.password())));
        user.setStatus(UserStatus.APPROVED);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setRole(roleRepository.findByName(RoleName.FACULTY).orElseThrow(() -> new ResourceNotFoundException("Faculty role not found")));
        User savedUser = userRepository.save(user);

        Faculty faculty = new Faculty();
        faculty.setUser(savedUser);
        faculty.setDepartment(departmentService.getEntity(request.departmentId()));
        faculty.setEmployeeCode(request.employeeCode());
        faculty.setDesignation(request.designation());
        return toResponse(facultyRepository.save(faculty));
    }

    public List<FacultyResponse> findAll() { return facultyRepository.findAll().stream().map(this::toResponse).toList(); }
    public FacultyResponse getById(Long id) { return toResponse(getEntity(id)); }
    public FacultyResponse getCurrentFaculty() { Faculty faculty = facultyRepository.findByUser_Id(currentUserService.getCurrentUserId()).orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found")); return toResponse(faculty); }
    public Faculty getCurrentFacultyEntity() { return facultyRepository.findByUser_Id(currentUserService.getCurrentUserId()).orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found")); }

    public FacultyResponse update(Long id, FacultyRequest request) {
        Faculty faculty = getEntity(id); User user = faculty.getUser();
        if (!user.getEmail().equalsIgnoreCase(request.email()) && userRepository.existsByEmail(request.email())) throw new BadRequestException("Email already exists");
        if (!faculty.getEmployeeCode().equalsIgnoreCase(request.employeeCode()) && facultyRepository.existsByEmployeeCode(request.employeeCode())) throw new BadRequestException("Employee code already exists");
        user.setName(request.name()); user.setEmail(request.email()); if (StringUtils.hasText(request.password())) user.setPassword(passwordEncoder.encode(request.password())); userRepository.save(user);
        faculty.setDepartment(departmentService.getEntity(request.departmentId())); faculty.setEmployeeCode(request.employeeCode()); faculty.setDesignation(request.designation());
        return toResponse(facultyRepository.save(faculty));
    }

    public void delete(Long id) { Faculty faculty = getEntity(id); User user = faculty.getUser(); facultyRepository.delete(faculty); userRepository.delete(user); }
    public Faculty getEntity(Long id) { return facultyRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Faculty not found")); }
    private String defaultPassword(String password) { return StringUtils.hasText(password) ? password : "Password@123"; }
    private FacultyResponse toResponse(Faculty faculty) { return new FacultyResponse(faculty.getId(), faculty.getUser().getId(), faculty.getUser().getName(), faculty.getUser().getEmail(), faculty.getEmployeeCode(), faculty.getDesignation(), faculty.getDepartment().getId(), faculty.getDepartment().getName()); }
}
