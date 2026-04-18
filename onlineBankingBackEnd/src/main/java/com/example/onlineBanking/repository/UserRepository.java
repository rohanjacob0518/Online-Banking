package com.example.onlineBanking.repository;


import com.example.onlineBanking.modal.User;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);
    
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.customer WHERE u.username = :username")
    Optional<User> findByUsernameWithCustomer(@Param("username") String username);
}
