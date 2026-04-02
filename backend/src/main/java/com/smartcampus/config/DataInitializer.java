package com.smartcampus.config;

import com.smartcampus.entity.Role;
import com.smartcampus.entity.RoleName;
import com.smartcampus.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeRoles(RoleRepository roleRepository) {
        return args -> {
            ensureRole(roleRepository, RoleName.ADMIN);
            ensureRole(roleRepository, RoleName.FACULTY);
            ensureRole(roleRepository, RoleName.STUDENT);
        };
    }

    private Role ensureRole(RoleRepository roleRepository, RoleName roleName) {
        return roleRepository.findByName(roleName).orElseGet(() -> {
            Role role = new Role();
            role.setName(roleName);
            return roleRepository.save(role);
        });
    }
}
