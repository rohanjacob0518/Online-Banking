package com.example.onlineBanking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.onlineBanking.service.CustomerService;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.modal.Role;
import com.example.onlineBanking.repository.UserRepository;
import com.example.onlineBanking.repository.RoleRepository;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
public class OnlineBankingApplication {

	public static void main(String[] args) {
		SpringApplication.run(OnlineBankingApplication.class, args);
	}

	@Bean
	@Transactional
	public CommandLineRunner initializeData(
			@Autowired UserRepository userRepository,
			@Autowired RoleRepository roleRepository) {
		return args -> {
			// Only initialize if no users exist
			if (userRepository.count() == 0) {
				System.out.println("Initializing default data...");
				
				// Create roles
				Role adminRole = new Role();
				adminRole.setRoleName("ADMIN");
				adminRole.setDescription("Administrator with full access");
				roleRepository.save(adminRole);
				
				Role employeeRole = new Role();
				employeeRole.setRoleName("EMPLOYEE");
				employeeRole.setDescription("Employee with limited access");
				roleRepository.save(employeeRole);
				
				Role customerRole = new Role();
				customerRole.setRoleName("CUSTOMER");
				customerRole.setDescription("Customer with basic access");
				roleRepository.save(customerRole);
				
				// Create default admin user
				User adminUser = new User();
				adminUser.setUsername("admin");
				adminUser.setPassword("admin123");
				adminUser.setFirstName("Admin");
				adminUser.setLastName("User");
				adminUser.setEmail("admin@bank.com");
				adminUser.setPhone("1234567890");
				adminUser.setRole(adminRole);
				adminUser.setActive(true);
				userRepository.save(adminUser);
				
				// Create default employee user
				User employeeUser = new User();
				employeeUser.setUsername("employee");
				employeeUser.setPassword("password");
				employeeUser.setFirstName("Default");
				employeeUser.setLastName("Employee");
				employeeUser.setEmail("employee@bank.com");
				employeeUser.setPhone("1234567891");
				employeeUser.setRole(employeeRole);
				employeeUser.setActive(true);
				userRepository.save(employeeUser);
				
				// Create default customer user
				User customerUser = new User();
				customerUser.setUsername("customer");
				customerUser.setPassword("password");
				customerUser.setFirstName("Default");
				customerUser.setLastName("Customer");
				customerUser.setEmail("customer@bank.com");
				customerUser.setPhone("1234567892");
				customerUser.setRole(customerRole);
				customerUser.setActive(true);
				userRepository.save(customerUser);
				
				// Create inactive customer user for testing
				User inactiveCustomerUser = new User();
				inactiveCustomerUser.setUsername("inactive_customer");
				inactiveCustomerUser.setPassword("password");
				inactiveCustomerUser.setFirstName("Inactive");
				inactiveCustomerUser.setLastName("Customer");
				inactiveCustomerUser.setEmail("inactive@bank.com");
				inactiveCustomerUser.setPhone("1234567893");
				inactiveCustomerUser.setRole(customerRole);
				inactiveCustomerUser.setActive(false);
				userRepository.save(inactiveCustomerUser);
				
				System.out.println("Default data initialized successfully.");
			} else {
				System.out.println("Database already contains data, skipping initialization.");
			}
		};
	}
}
