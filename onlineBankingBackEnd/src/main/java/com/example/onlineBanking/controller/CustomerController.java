package com.example.onlineBanking.controller;

import com.example.onlineBanking.dto.CustomerRegistrationRequest;
import com.example.onlineBanking.dto.UpdateCustomerRequest;
import com.example.onlineBanking.dto.ChangePasswordRequest;

import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.Customer;
import com.example.onlineBanking.service.CustomerService;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import com.example.onlineBanking.modal.Account;
import com.example.onlineBanking.service.AccountService;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.modal.Role;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @Autowired
    private AccountService accountService;

    /**
     * Get all customers
     */
    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        List<Customer> customers = customerService.getAllCustomers();
        
        System.out.println("=== GET ALL CUSTOMERS DEBUG ===");
        System.out.println("Total customers found: " + customers.size());
        
        for (int i = 0; i < customers.size(); i++) {
            Customer customer = customers.get(i);
            System.out.println("Customer " + (i + 1) + ":");
            System.out.println("  Customer ID: " + customer.getCustomerId());
            System.out.println("  SSN: " + customer.getSsn());
            if (customer.getUser() != null) {
                System.out.println("  User ID: " + customer.getUser().getUserId());
                System.out.println("  Username: " + customer.getUser().getUsername());
                System.out.println("  First Name: " + customer.getUser().getFirstName());
                System.out.println("  Last Name: " + customer.getUser().getLastName());
                System.out.println("  Email: " + customer.getUser().getEmail());
                System.out.println("  Phone: " + customer.getUser().getPhone());
                System.out.println("  Is Active: " + customer.getUser().isActive());
                System.out.println("  Role: " + (customer.getUser().getRole() != null ? customer.getUser().getRole().getRoleName() : "NULL"));
            } else {
                System.out.println("  User: NULL");
            }
            System.out.println("---");
        }
        System.out.println("=== END DEBUG ===");
        
        return ResponseEntity.ok(customers);
    }

    /**
     * Get customer by ID
     */
    @GetMapping("/{customerId}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable int customerId) {
        try {
            Customer customer = customerService.getCustomerById(customerId);
            return ResponseEntity.ok(customer);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Search customers by term
     */
    @GetMapping("/search")
    public ResponseEntity<List<Customer>> searchCustomers(@RequestParam String q) {
        List<Customer> customers = customerService.searchCustomers(q);
        return ResponseEntity.ok(customers);
    }

    /**
     * Advanced search customers with filters
     */
    @GetMapping("/search/advanced")
    public ResponseEntity<List<Customer>> advancedSearchCustomers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String ssn,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String city) {
        List<Customer> customers = customerService.advancedSearchCustomers(name, ssn, status, city);
        return ResponseEntity.ok(customers);
    }

    /**
     * Endpoint to handle new customer registration.
     * @param request The customer registration data transfer object.
     * @return A response entity containing the created customer or an error message.
     */
    
  
    
    @PostMapping("/register")
    public ResponseEntity<?> createCustomer(@Valid @RequestBody Map<String, Object> request) {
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
            
            Customer newCustomer = customerService.registerCustomer(customerRequest, initiator);
            
            return new ResponseEntity<>(newCustomer, HttpStatus.CREATED);
            
        } catch (IllegalStateException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
            
        } catch (Exception e) {
            return new ResponseEntity<>("An unexpected error occurred.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }  
    
		@PutMapping("/{customerId}")
		@CrossOrigin(origins = "http://localhost:4200")
		public ResponseEntity<?> updateCustomer(@PathVariable int customerId, @Valid @RequestBody Map<String, Object> request) {
		    try {
		     
		        UpdateCustomerRequest customerRequest = new UpdateCustomerRequest();
		        customerRequest.setFirstName((String) request.get("firstName"));
		        customerRequest.setLastName((String) request.get("lastName"));
		        customerRequest.setEmail((String) request.get("email"));
		        customerRequest.setPhone((String) request.get("phone"));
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
		            initiator.setUsername("unknown");
		            Role defaultRole = new Role();
		            defaultRole.setRoleName("CUSTOMER");
		            initiator.setRole(defaultRole);
		        }
		        
		        Customer updatedCustomer = customerService.updateCustomer(customerId, customerRequest, initiator);
		        return ResponseEntity.ok(updatedCustomer);
		    } catch (ResourceNotFoundException e) {
		        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
		    } catch (IllegalStateException e) {
		        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
		    }
		}
		


    /**
     * Toggle customer status (activate/deactivate)
     */
    @PatchMapping("/{customerId}/status")
    @CrossOrigin(origins = "http://localhost:4200")
    public ResponseEntity<?> toggleCustomerStatus(@PathVariable int customerId, @RequestBody Map<String, Object> request) {
        try {
            Object isActiveObj = request.getOrDefault("isActive", true);
            boolean isActive = isActiveObj instanceof Boolean ? (Boolean) isActiveObj : true;
            
            // Get current user info from request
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
                initiator.setUsername("unknown");
                Role defaultRole = new Role();
                defaultRole.setRoleName("CUSTOMER");
                initiator.setRole(defaultRole);
            }
            
            Customer updatedCustomer = customerService.toggleCustomerStatus(customerId, isActive, initiator);
            
                    List<Account> updatedAccounts = accountService.getAccountsByCustomerId(customerId);
            
            String action = isActive ? "activated" : "deactivated";
            return ResponseEntity.ok(Map.of(
                "message", "Customer " + action + " successfully",
                "customer", updatedCustomer,
                "accounts", updatedAccounts
            ));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Failed to update customer status: " + e.getMessage()));
        }
    }

    /**
     * Change customer password
     */
    @PostMapping("/{customerId}/change-password")
    public ResponseEntity<?> changePassword(@PathVariable int customerId, @Valid @RequestBody Map<String, Object> request) {
        try {
            String oldPassword = (String) request.get("oldPassword");
            String newPassword = (String) request.get("newPassword");
            
           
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
                initiator.setUsername("unknown");
                Role defaultRole = new Role();
                defaultRole.setRoleName("CUSTOMER");
                initiator.setRole(defaultRole);
            }
            
            customerService.changePassword(customerId, oldPassword, newPassword, initiator);
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Change customer password by user ID
     */
    @PostMapping("/by-user/{userId}/change-password")
    public ResponseEntity<?> changePasswordByUserId(@PathVariable int userId, @Valid @RequestBody Map<String, Object> request) {
        try {
            String oldPassword = (String) request.get("oldPassword");
            String newPassword = (String) request.get("newPassword");
            
           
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
                initiator.setUsername("unknown");
                Role defaultRole = new Role();
                defaultRole.setRoleName("CUSTOMER");
                initiator.setRole(defaultRole);
            }
            
            customerService.changePasswordByUserId(userId, oldPassword, newPassword, initiator);
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Toggle customer verification status (for employees)
     */
    @PatchMapping("/{customerId}/verification")
    public ResponseEntity<?> toggleCustomerVerification(@PathVariable int customerId, @RequestBody Map<String, Object> request) {
        try {
            Object isVerifiedObj = request.get("isVerified");
            if (isVerifiedObj == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "isVerified field is required"));
            }
            Boolean isVerified = isVerifiedObj instanceof Boolean ? (Boolean) isVerifiedObj : Boolean.valueOf(isVerifiedObj.toString());
            
           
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
                initiator.setUsername("unknown");
                Role defaultRole = new Role();
                defaultRole.setRoleName("CUSTOMER");
                initiator.setRole(defaultRole);
            }
            
            Customer updatedCustomer = customerService.toggleCustomerVerification(customerId, isVerified, initiator);
            return ResponseEntity.ok(updatedCustomer);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "Failed to update verification status"));
        }
    }

}
