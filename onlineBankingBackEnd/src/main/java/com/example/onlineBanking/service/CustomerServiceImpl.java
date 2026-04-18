package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.CustomerRegistrationRequest;
import com.example.onlineBanking.dto.UpdateCustomerRequest;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.Customer;
import com.example.onlineBanking.modal.Role;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.repository.CustomerRepository;
import com.example.onlineBanking.repository.RoleRepository;
import com.example.onlineBanking.repository.UserRepository;
import com.example.onlineBanking.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import com.example.onlineBanking.modal.Account;
import com.example.onlineBanking.repository.AccountRepository;

@Service
public class CustomerServiceImpl implements CustomerService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private AuditService auditService;

    @Autowired
    private AccountRepository accountRepository;

    @Override
    public List<Customer> getAllCustomers() {
        return customerRepository.findAllWithUserAndRole();
    }

    @Override
    public Customer getCustomerById(int customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
    }

    @Override
    public List<Customer> searchCustomers(String searchTerm) {
        
        List<Customer> allCustomers = customerRepository.findAllWithUserAndRole();
        
      
        return allCustomers.stream()
                .filter(customer -> {
                    String fullName = (customer.getUser().getFirstName() + " " + customer.getUser().getLastName()).toLowerCase();
                    return fullName.contains(searchTerm.toLowerCase()) ||
                           customer.getSsn().toLowerCase().contains(searchTerm.toLowerCase()) ||
                           customer.getUser().getPhone().toLowerCase().contains(searchTerm.toLowerCase()) ||
                           customer.getUser().getEmail().toLowerCase().contains(searchTerm.toLowerCase());
                })
                .toList();
    }

    @Override
    public List<Customer> advancedSearchCustomers(String name, String ssn, String status, String city) {
       
        List<Customer> allCustomers = customerRepository.findAllWithUserAndRole();
        
        return allCustomers.stream()
                .filter(customer -> {
                   
                    if (name != null && !name.trim().isEmpty()) {
                        String fullName = (customer.getUser().getFirstName() + " " + customer.getUser().getLastName()).toLowerCase();
                        if (!fullName.contains(name.toLowerCase().trim())) {
                            return false;
                        }
                    }
                    
                   
                    if (ssn != null && !ssn.trim().isEmpty()) {
                        if (!customer.getSsn().contains(ssn.trim())) {
                            return false;
                        }
                    }
                    
                    
                    if (status != null && !status.trim().isEmpty()) {
                        boolean isActive = "active".equalsIgnoreCase(status.trim());
                        if (customer.getUser().isActive() != isActive) {
                            return false;
                        }
                    }
                    
               
                    if (city != null && !city.trim().isEmpty()) {
                        if (!customer.getCity().toLowerCase().contains(city.toLowerCase().trim())) {
                            return false;
                        }
                    }
                    
                    return true;
                })
                .sorted((c1, c2) -> c2.getUser().getCreatedAt().compareTo(c1.getUser().getCreatedAt())) // Descending by creation date
                .toList();
    }

    @Override
    @Transactional
    public Customer registerCustomer(CustomerRegistrationRequest request, User initiator) {
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email '" + request.getEmail() + "' is already registered. Please use a different email address.");
        }
        
        
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username '" + request.getUsername() + "' is already taken. Please choose a different username.");
        }
        
        
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        
       
        Role customerRole = roleRepository.findById(3)
                .orElseThrow(() -> new RuntimeException("Customer role not found"));
        user.setRole(customerRole);
        
        User savedUser = userRepository.save(user);

        Customer customer = new Customer();
        customer.setUser(savedUser);
        customer.setSsn(request.getSsn());
        customer.setAddress(request.getAddress());
        customer.setCity(request.getCity());
        customer.setState(request.getState());
        customer.setPostalCode(request.getPostalCode());
        customer.setVerified(false);
        
      
        savedUser.setCustomer(customer);
        customer.setUser(savedUser);
        
        
        Customer savedCustomer = customerRepository.save(customer);
        
       
        auditService.logActivity(initiator, "CREATE", "customers", savedCustomer.getCustomerId());
        
        System.out.println("User " + savedUser.getUsername() + " registered with customer ID: " + savedCustomer.getCustomerId());
        
        return savedCustomer;
    }

    @Override
    @Transactional
    public User registerEmployee(CustomerRegistrationRequest request, User initiator) {
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email '" + request.getEmail() + "' is already registered. Please use a different email address.");
        }
        
      
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username '" + request.getUsername() + "' is already taken. Please choose a different username.");
        }
        
        
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setLastLogin(null); 
        
       
        Role employeeRole = roleRepository.findById(2)
                .orElseThrow(() -> new RuntimeException("Employee role not found"));
        user.setRole(employeeRole);
        
        User savedUser = userRepository.save(user);
        
       
        auditService.logActivity(initiator, "CREATE_EMPLOYEE", "users", savedUser.getUserId());
        
        System.out.println("User " + savedUser.getUsername() + " registered as employee with user ID: " + savedUser.getUserId());
        
        return savedUser;
    }

    @Override
    @Transactional
    public Customer updateCustomer(int customerId, UpdateCustomerRequest request, User initiator) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        User user = customer.getUser();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        userRepository.save(user);

        customer.setAddress(request.getAddress());
        customer.setCity(request.getCity());
        customer.setState(request.getState());
        customer.setPostalCode(request.getPostalCode());
        
        Customer savedCustomer = customerRepository.save(customer);
        
        
        auditService.logActivity(initiator, "UPDATE", "customers", customerId);
        
        return savedCustomer;
    }



    @Override
    public void changePassword(int customerId, String oldPassword, String newPassword, User initiator) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        User user = customer.getUser();
        if (!user.getPassword().equals(oldPassword)) {
            throw new IllegalStateException("Old password is incorrect");
        }
        
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalStateException("New password must be at least 8 characters long");
        }
        
        user.setPassword(newPassword);
        userRepository.save(user);
        
       
        auditService.logActivity(initiator, "PASSWORD_CHANGE", "users", user.getUserId());
    }

    @Override
    public void changePasswordByUserId(int userId, String oldPassword, String newPassword, User initiator) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        if (!user.getPassword().equals(oldPassword)) {
            throw new IllegalStateException("Old password is incorrect");
        }
        
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalStateException("New password must be at least 8 characters long");
        }
        
        user.setPassword(newPassword);
        userRepository.save(user);
        
       
        auditService.logActivity(initiator, "PASSWORD_CHANGE", "users", user.getUserId());
    }

    @Override
    @Transactional
    public Customer toggleCustomerVerification(int customerId, boolean isVerified, User initiator) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        customer.setVerified(isVerified);
        Customer savedCustomer = customerRepository.save(customer);
        
       
        String action = isVerified ? "VERIFY_CUSTOMER" : "UNVERIFY_CUSTOMER";
        auditService.logActivity(initiator, action, "customers", customerId);
        
        return savedCustomer;
    }

    @Override
    @Transactional
    public Customer toggleCustomerStatus(int customerId, boolean isActive, User initiator) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        User user = customer.getUser();
        user.setActive(isActive);
        userRepository.save(user);
        
        String action = isActive ? "ACTIVATE_CUSTOMER" : "DEACTIVATE_CUSTOMER";
        auditService.logActivity(initiator, action, "customers", customerId);
        
        return customer;
    }

    @Override
    @Transactional
    public Customer updateCustomerInfo(Long customerId, Map<String, String> updateData, User initiator) {
        Customer customer = customerRepository.findById(customerId.intValue())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

      
        if (updateData.containsKey("ssn")) {
            customer.setSsn(updateData.get("ssn"));
        }
        if (updateData.containsKey("address")) {
            customer.setAddress(updateData.get("address"));
        }
        if (updateData.containsKey("city")) {
            customer.setCity(updateData.get("city"));
        }
        if (updateData.containsKey("state")) {
            customer.setState(updateData.get("state"));
        }
        if (updateData.containsKey("postalCode")) {
            customer.setPostalCode(updateData.get("postalCode"));
        }

        Customer savedCustomer = customerRepository.save(customer);
        
       
        auditService.logActivity(initiator, "UPDATE_INFO", "customers", savedCustomer.getCustomerId());
        
        return savedCustomer;
    }
}

