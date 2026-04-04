package com.smartcampus.service;

import com.smartcampus.dto.auth.AuthResponse;
import com.smartcampus.dto.auth.AuthUserDto;
import com.smartcampus.dto.auth.LoginRequest;
import com.smartcampus.dto.auth.RegisterRequest;
import com.smartcampus.dto.auth.RegistrationResponse;
import com.smartcampus.entity.Department;
import com.smartcampus.entity.Faculty;
import com.smartcampus.entity.Role;
import com.smartcampus.entity.Student;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.FacultyRepository;
import com.smartcampus.repository.RoleRepository;
import com.smartcampus.repository.StudentRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.security.CustomUserDetails;
import com.smartcampus.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentService departmentService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       UserRepository userRepository,
                       RoleRepository roleRepository,
                       StudentRepository studentRepository,
                       FacultyRepository facultyRepository,
                       DepartmentService departmentService,
                       PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.departmentService = departmentService;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!user.isEnabled()) {
            throw new BadRequestException("Your account is disabled. Please contact admin.");
        }
        if (user.getStatus() == UserStatus.PENDING) {
            throw new BadRequestException("Your account is pending admin approval.");
        }
        if (user.getStatus() == UserStatus.REJECTED) {
            throw new BadRequestException("Your registration was rejected by admin.");
        }

        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails);
        AuthUserDto authUser = new AuthUserDto(
                userDetails.getId(),
                userDetails.getName(),
                userDetails.getUsername(),
                userDetails.getRole(),
                userDetails.getStatus()
        );
        return new AuthResponse(token, authUser);
    }

    public RegistrationResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email already exists");
        }

        validateRoleSpecificFields(request);

        Role role = roleRepository.findByName(request.role())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found"));

        UserStatus initialStatus = request.isAdmin() ? UserStatus.APPROVED : UserStatus.PENDING;

        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(role);
        user.setStatus(initialStatus);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());
        User savedUser = userRepository.save(user);

        if (request.isStudent()) {
            if (studentRepository.existsByRollNumber(request.rollNumber())) {
                throw new BadRequestException("Roll number already exists");
            }
            Department department = departmentService.getEntity(request.departmentId());
            Student student = new Student();
            student.setUser(savedUser);
            student.setDepartment(department);
            student.setRollNumber(request.rollNumber());
            student.setBatchYear(request.batchYear());
            studentRepository.save(student);
        }

        if (request.isFaculty()) {
            if (facultyRepository.existsByEmployeeCode(request.employeeCode())) {
                throw new BadRequestException("Employee code already exists");
            }
            Department department = departmentService.getEntity(request.departmentId());
            Faculty faculty = new Faculty();
            faculty.setUser(savedUser);
            faculty.setDepartment(department);
            faculty.setEmployeeCode(request.employeeCode());
            faculty.setDesignation(request.designation());
            facultyRepository.save(faculty);
        }

        if (request.isAdmin()) {
            return new RegistrationResponse("Admin account created successfully. You can log in now.", UserStatus.APPROVED.name());
        }

        return new RegistrationResponse("Your account is pending admin approval.", UserStatus.PENDING.name());
    }

    private void validateRoleSpecificFields(RegisterRequest request) {
        if (request.isStudent()) {
            if (request.departmentId() == null || !StringUtils.hasText(request.rollNumber()) || request.batchYear() == null) {
                throw new BadRequestException("Student registration requires department, roll number, and batch year");
            }
        }

        if (request.isFaculty()) {
            if (request.departmentId() == null || !StringUtils.hasText(request.employeeCode()) || !StringUtils.hasText(request.designation())) {
                throw new BadRequestException("Faculty registration requires department, employee code, and designation");
            }
        }
    }
}
