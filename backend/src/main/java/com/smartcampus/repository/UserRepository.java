package com.smartcampus.repository;

import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    @EntityGraph(attributePaths = {"role"})
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @EntityGraph(attributePaths = {"role"})
    List<User> findByRole_Name(RoleName roleName);

    @EntityGraph(attributePaths = {"role"})
    List<User> findByStatus(UserStatus status);

    @EntityGraph(attributePaths = {"role"})
    List<User> findByRole_NameAndStatus(RoleName roleName, UserStatus status);

    long countByStatus(UserStatus status);

    @EntityGraph(attributePaths = {"role"})
    List<User> findByEnabled(boolean enabled);

    @Override
    @EntityGraph(attributePaths = {"role"})
    List<User> findAll();
}
