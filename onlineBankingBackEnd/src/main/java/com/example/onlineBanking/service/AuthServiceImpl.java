package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.LoginRequest;
import com.example.onlineBanking.dto.LoginResponse;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public LoginResponse authenticateUser(LoginRequest loginRequest) {
    	System.out.println("Inside authenticate user");
    	 System.out.println("User name is "+loginRequest.getUsername());
         System.out.println("Password is "+ loginRequest.getPassword());
        User user = userRepository.findByUsernameWithCustomer(loginRequest.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Invalid username or password"));
        System.out.println("User name is "+loginRequest.getUsername());
        System.out.println("Password is "+ loginRequest.getPassword());

        boolean isPasswordCorrect = loginRequest.getPassword().equals(user.getPassword());
        System.out.println(isPasswordCorrect);

        if (isPasswordCorrect) {
        	System.out.println("Inside sucess login");
            
            if (!user.isActive()) {
                throw new RuntimeException("Account is deactivated. Please contact customer service to reactivate your account.");
            }
            
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
            
            if (user.getCustomer() != null) {
                System.out.println("User " + user.getUsername() + " has customer ID: " + user.getCustomer().getCustomerId());
            } else {
                System.out.println("User " + user.getUsername() + " has NO customer relationship loaded");
            }
            
            return convertToLoginResponse(user);
        } else {
            throw new ResourceNotFoundException("Invalid username or password");
        }
    }
    
    private LoginResponse convertToLoginResponse(User user) {
        LoginResponse response = new LoginResponse();
        
        response.setUserId(user.getUserId());
        response.setUsername(user.getUsername());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole());
        response.setActive(user.isActive());
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLogin(user.getLastLogin());
        
        if (user.getCustomer() != null) {
            response.setCustomerId(user.getCustomer().getCustomerId());
            response.setCustomerSsn(user.getCustomer().getSsn());
            response.setCustomerAddress(user.getCustomer().getAddress());
            response.setCustomerCity(user.getCustomer().getCity());
            response.setCustomerState(user.getCustomer().getState());
            response.setCustomerPostalCode(user.getCustomer().getPostalCode());
            response.setCustomerIsVerified(user.getCustomer().isVerified());
        }
        
        return response;
    }
}