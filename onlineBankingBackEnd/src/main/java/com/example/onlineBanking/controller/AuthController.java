package com.example.onlineBanking.controller;

import com.example.onlineBanking.dto.CustomerRegistrationRequest;
import com.example.onlineBanking.dto.LoginRequest;
import com.example.onlineBanking.dto.LoginResponse;
import com.example.onlineBanking.dto.ChangePasswordRequest;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.modal.Role;
import com.example.onlineBanking.service.AuthService;
import com.example.onlineBanking.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class AuthController {

    @Autowired
    private AuthService authService;
    
    @Autowired
    private CustomerService customerService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            if (loginRequest.getUserType() == null || loginRequest.getUserType().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "User type is required"));
            }
            
            LoginResponse loginResponse = authService.authenticateUser(loginRequest);
            
            if (!loginResponse.getRole().getRoleName().equalsIgnoreCase(loginRequest.getUserType())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "Access denied. You selected " + loginRequest.getUserType() + 
                          " but your account is " + loginResponse.getRole().getRoleName())
                );
            }
            
            return ResponseEntity.ok(loginResponse);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("deactivated")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "An error occurred during login"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(@RequestBody Map<String, Object> request) {
        try {
           
            CustomerRegistrationRequest customerRequest = new CustomerRegistrationRequest();
            customerRequest.setUsername((String) request.get("username"));
            customerRequest.setPassword((String) request.get("password"));
            customerRequest.setFirstName((String) request.get("firstName"));
            customerRequest.setLastName((String) request.get("lastName"));
            customerRequest.setEmail((String) request.get("email"));
            customerRequest.setPhone((String) request.get("phone"));
            customerRequest.setSsn((String) request.get("ssn"));
            customerRequest.setAddress((String) request.get("address"));
            customerRequest.setCity((String) request.get("city"));
            customerRequest.setState((String) request.get("state"));
            customerRequest.setPostalCode((String) request.get("postalCode"));
            
           
            Map<String, Object> currentUserInfo = (Map<String, Object>) request.get("currentUser");
            User initiator = null;
            
            if (currentUserInfo != null) {
                
                initiator = new User();
                initiator.setUsername((String) currentUserInfo.get("username"));
                initiator.setUserId((Integer) currentUserInfo.get("userId"));
                Role role = new Role();
                role.setRoleName((String) currentUserInfo.get("roleName"));
                initiator.setRole(role);
            } else {
               
                initiator = new User();
                initiator.setUsername(customerRequest.getUsername());
                Role customerRole = new Role();
                customerRole.setRoleName("CUSTOMER");
                initiator.setRole(customerRole);
            }
            
            var newCustomer = customerService.registerCustomer(customerRequest, initiator);
            return ResponseEntity.status(HttpStatus.CREATED).body(newCustomer);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/admin/add-employee")
    public ResponseEntity<?> addEmployee(@RequestBody Map<String, Object> request) {
        try {
            
            CustomerRegistrationRequest customerRequest = new CustomerRegistrationRequest();
            customerRequest.setUsername((String) request.get("username"));
            customerRequest.setPassword((String) request.get("password"));
            customerRequest.setFirstName((String) request.get("firstName"));
            customerRequest.setLastName((String) request.get("lastName"));
            customerRequest.setEmail((String) request.get("email"));
            customerRequest.setPhone((String) request.get("phone"));
            customerRequest.setSsn((String) request.get("ssn"));
            customerRequest.setAddress((String) request.get("address"));
            customerRequest.setCity((String) request.get("city"));
            customerRequest.setState((String) request.get("state"));
            customerRequest.setPostalCode((String) request.get("postalCode"));
            
            
            Map<String, Object> currentUserInfo = (Map<String, Object>) request.get("currentUser");
            User currentUser = null;
            
            if (currentUserInfo != null) {
                currentUser = new User();
                currentUser.setUsername((String) currentUserInfo.get("username"));
                currentUser.setUserId((Integer) currentUserInfo.get("userId"));
                Role role = new Role();
                role.setRoleName((String) currentUserInfo.get("roleName"));
                currentUser.setRole(role);
            } else {
                
                currentUser = new User();
                currentUser.setUsername("admin");
                Role adminRole = new Role();
                adminRole.setRoleName("ADMIN");
                currentUser.setRole(adminRole);
            }
            
            var newEmployee = customerService.registerEmployee(customerRequest, currentUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(newEmployee);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, Object> request) {
        try {
            Integer userId = (Integer) request.get("userId");
            String oldPassword = (String) request.get("oldPassword");
            String newPassword = (String) request.get("newPassword");
            
            if (userId == null || oldPassword == null || newPassword == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "userId, oldPassword, and newPassword are required"));
            }
            
            
            User tempUser = new User();
            tempUser.setUserId(userId);
            Role customerRole = new Role();
            customerRole.setRoleName("CUSTOMER");
            tempUser.setRole(customerRole);
            
            customerService.changePasswordByUserId(userId, oldPassword, newPassword, tempUser);
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "An error occurred while changing password"));
        }
    }
}