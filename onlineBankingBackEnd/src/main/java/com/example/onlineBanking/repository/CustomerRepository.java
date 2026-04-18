package com.example.onlineBanking.repository;

import com.example.onlineBanking.modal.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Integer> {
    
    @Query("SELECT c FROM Customer c JOIN FETCH c.user u JOIN FETCH u.role ORDER BY c.customerId")
    List<Customer> findAllWithUserAndRole();
}
