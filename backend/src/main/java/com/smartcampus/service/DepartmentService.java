package com.smartcampus.service;

import com.smartcampus.dto.department.DepartmentRequest;
import com.smartcampus.dto.department.DepartmentResponse;
import com.smartcampus.entity.Department;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public DepartmentResponse create(DepartmentRequest request) {
        if (departmentRepository.existsByNameIgnoreCase(request.name())) {
            throw new BadRequestException("Department name already exists");
        }
        if (departmentRepository.existsByCodeIgnoreCase(request.code())) {
            throw new BadRequestException("Department code already exists");
        }

        Department department = new Department();
        department.setName(request.name());
        department.setCode(request.code().toUpperCase());
        return toResponse(departmentRepository.save(department));
    }

    public List<DepartmentResponse> findAll() {
        return departmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department department = getEntity(id);
        department.setName(request.name());
        department.setCode(request.code().toUpperCase());
        return toResponse(departmentRepository.save(department));
    }

    public void delete(Long id) {
        Department department = getEntity(id);
        departmentRepository.delete(department);
    }

    public Department getEntity(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }

    private DepartmentResponse toResponse(Department department) {
        return new DepartmentResponse(department.getId(), department.getName(), department.getCode());
    }
}
