package com.smartcampus.service;

import com.smartcampus.dto.student.StudentRequest;
import com.smartcampus.dto.student.StudentResponse;
import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.Student;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.RoleRepository;
import com.smartcampus.repository.StudentRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final DepartmentService departmentService;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUserService;

    public StudentService(StudentRepository studentRepository,
                          UserRepository userRepository,
                          DepartmentService departmentService,
                          RoleRepository roleRepository,
                          PasswordEncoder passwordEncoder,
                          CurrentUserService currentUserService) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.departmentService = departmentService;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.currentUserService = currentUserService;
    }

    public StudentResponse create(StudentRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email already exists");
        }
        if (studentRepository.existsByRollNumber(request.rollNumber())) {
            throw new BadRequestException("Roll number already exists");
        }

        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(defaultPassword(request.password())));
        user.setStatus(UserStatus.APPROVED);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setRole(roleRepository.findByName(RoleName.STUDENT)
                .orElseThrow(() -> new ResourceNotFoundException("Student role not found")));
        User savedUser = userRepository.save(user);

        Student student = new Student();
        student.setUser(savedUser);
        student.setDepartment(departmentService.getEntity(request.departmentId()));
        student.setRollNumber(request.rollNumber());
        student.setBatchYear(request.batchYear());
        return toResponse(studentRepository.save(student));
    }

    public List<StudentResponse> findAll() { return studentRepository.findAll().stream().map(this::toResponse).toList(); }
    public StudentResponse getById(Long id) { return toResponse(getEntity(id)); }
    public StudentResponse getCurrentStudent() { Student student = studentRepository.findByUser_Id(currentUserService.getCurrentUserId()).orElseThrow(() -> new ResourceNotFoundException("Student profile not found")); return toResponse(student); }
    public Student getCurrentStudentEntity() { return studentRepository.findByUser_Id(currentUserService.getCurrentUserId()).orElseThrow(() -> new ResourceNotFoundException("Student profile not found")); }

    public StudentResponse update(Long id, StudentRequest request) {
        Student student = getEntity(id);
        User user = student.getUser();
        if (!user.getEmail().equalsIgnoreCase(request.email()) && userRepository.existsByEmail(request.email())) throw new BadRequestException("Email already exists");
        if (!student.getRollNumber().equalsIgnoreCase(request.rollNumber()) && studentRepository.existsByRollNumber(request.rollNumber())) throw new BadRequestException("Roll number already exists");
        user.setName(request.name()); user.setEmail(request.email()); if (StringUtils.hasText(request.password())) user.setPassword(passwordEncoder.encode(request.password())); userRepository.save(user);
        student.setDepartment(departmentService.getEntity(request.departmentId())); student.setRollNumber(request.rollNumber()); student.setBatchYear(request.batchYear());
        return toResponse(studentRepository.save(student));
    }

    public void delete(Long id) { Student student = getEntity(id); User user = student.getUser(); studentRepository.delete(student); userRepository.delete(user); }
    public Student getEntity(Long id) { return studentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student not found")); }
    private String defaultPassword(String password) { return StringUtils.hasText(password) ? password : "Password@123"; }
    private StudentResponse toResponse(Student student) { return new StudentResponse(student.getId(), student.getUser().getId(), student.getUser().getName(), student.getUser().getEmail(), student.getRollNumber(), student.getBatchYear(), student.getDepartment().getId(), student.getDepartment().getName()); }
}
