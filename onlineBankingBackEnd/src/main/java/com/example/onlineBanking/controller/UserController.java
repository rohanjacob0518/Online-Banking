package com.example.onlineBanking.controller;

import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.modal.Customer;
import com.example.onlineBanking.service.UserService;
import com.example.onlineBanking.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private CustomerService customerService;

    /**
     * Update user profile information
     */
    @PutMapping("/{userId}/profile")
    public ResponseEntity<User> updateUserProfile(
            @PathVariable Integer userId,
            @RequestBody Map<String, String> updateData) {
        
        try {
            User updatedUser = userService.updateUserProfile(userId, updateData);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get user profile by ID
     */
    @GetMapping("/{userId}/profile")
    public ResponseEntity<User> getUserProfile(@PathVariable Integer userId) {
        try {
            User user = userService.getUserById(userId);
            if (user != null) {
                return ResponseEntity.ok(user);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Update customer information
     */
    @PutMapping("/customers/{customerId}")
    public ResponseEntity<Customer> updateCustomerInfo(
            @PathVariable Long customerId,
            @RequestBody Map<String, String> updateData) {
        
        try {
            Customer updatedCustomer = customerService.updateCustomerInfo(customerId, updateData, null);
            return ResponseEntity.ok(updatedCustomer);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Change user password
     */
    @PostMapping("/{userId}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Integer userId,
            @RequestBody Map<String, String> passwordData) {
        
        try {
            String oldPassword = passwordData.get("oldPassword");
            String newPassword = passwordData.get("newPassword");
            
            if (oldPassword == null || newPassword == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Old password and new password are required"));
            }
            
            userService.changePassword(userId, oldPassword, newPassword);
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
