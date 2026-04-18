package com.example.onlineBanking.service;

import com.example.onlineBanking.modal.User;
import java.util.Map;

public interface UserService {
    
    /**
     * Update user profile information
     */
    User updateUserProfile(Integer userId, Map<String, String> updateData);
    
    /**
     * Get user by ID
     */
    User getUserById(Integer userId);
    
    /**
     * Change user password
     */
    void changePassword(Integer userId, String oldPassword, String newPassword);
}
