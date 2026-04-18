package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.LoginRequest;
import com.example.onlineBanking.dto.LoginResponse;
import com.example.onlineBanking.modal.User;

public interface AuthService {
    LoginResponse authenticateUser(LoginRequest loginRequest);
}