package com.example.onlineBanking.repository;

import com.example.onlineBanking.modal.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> {
    List<Account> findByCustomerCustomerId(int customerId);
    
    @Query("SELECT a FROM Account a WHERE a.customer.customerId = :customerId")
    List<Account> findAccountsByCustomerId(@Param("customerId") int customerId);
    
    /**
     * Check if an account number already exists
     */
    boolean existsByAccountNumber(String accountNumber);
    
    /**
     * Find account by account number
     */
    Optional<Account> findByAccountNumber(String accountNumber);
}
