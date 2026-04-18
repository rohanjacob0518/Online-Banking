package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.CustomerRegistrationRequest;
import com.example.onlineBanking.dto.UpdateCustomerRequest;
import com.example.onlineBanking.modal.Customer;
import com.example.onlineBanking.modal.User;

import java.util.List;
import java.util.Map;

public interface CustomerService {
    Customer registerCustomer(CustomerRegistrationRequest request, User initiator);
    User registerEmployee(CustomerRegistrationRequest request, User initiator);
    Customer updateCustomer(int customerId, UpdateCustomerRequest request, User initiator);
    List<Customer> getAllCustomers();
    Customer getCustomerById(int customerId);
    List<Customer> searchCustomers(String searchTerm);
    List<Customer> advancedSearchCustomers(String name, String ssn, String status, String city);
    void changePassword(int customerId, String oldPassword, String newPassword, User initiator);
    void changePasswordByUserId(int userId, String oldPassword, String newPassword, User initiator);
    Customer toggleCustomerVerification(int customerId, boolean isVerified, User initiator);
    Customer toggleCustomerStatus(int customerId, boolean isActive, User initiator);
    Customer updateCustomerInfo(Long customerId, Map<String, String> updateData, User initiator);
}