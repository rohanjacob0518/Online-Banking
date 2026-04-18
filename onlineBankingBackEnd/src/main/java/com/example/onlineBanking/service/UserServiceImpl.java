package com.example.onlineBanking.service;

import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.repository.UserRepository;
import com.example.onlineBanking.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AuditService auditService;

    @Override
    @Transactional
    public User updateUserProfile(Integer userId, Map<String, String> updateData) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        
        if (updateData.containsKey("firstName")) {
            user.setFirstName(updateData.get("firstName"));
        }
        if (updateData.containsKey("lastName")) {
            user.setLastName(updateData.get("lastName"));
        }
        if (updateData.containsKey("email")) {
            user.setEmail(updateData.get("email"));
        }
        if (updateData.containsKey("phone")) {
            user.setPhone(updateData.get("phone"));
        }

        User savedUser = userRepository.save(user);
        
     
        auditService.logActivity(savedUser, "UPDATE_PROFILE", "users", savedUser.getUserId());
        
        return savedUser;
    }

    @Override
    public User getUserById(Integer userId) {
        return userRepository.findById(userId).orElse(null);
    }

    @Override
    @Transactional
    public void changePassword(Integer userId, String oldPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

       
        if (!user.getPassword().equals(oldPassword)) {
            throw new RuntimeException("Old password is incorrect");
        }
        
      
        if (newPassword == null || newPassword.length() < 8) {
            throw new RuntimeException("New password must be at least 8 characters long");
        }
        
     
        user.setPassword(newPassword);
        userRepository.save(user);
        
      
        auditService.logActivity(user, "PASSWORD_CHANGE", "users", user.getUserId());
    }
}
