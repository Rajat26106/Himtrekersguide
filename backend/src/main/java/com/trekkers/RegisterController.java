
package com.trekkers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "https://rajat26106.github.io")
public class RegisterController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegisterController(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {

        if (user.getName() == null || user.getName().isBlank()
            || user.getEmail() == null || user.getEmail().isBlank()
            || user.getPassword() == null
            || user.getPassword().length() < 8) {

            return ResponseEntity.badRequest().body(
                Map.of("message",
                "Valid name, email and 8-character password required")
            );
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Email already registered")
            );
        }

        // Never accept ADMIN role from public registration
        user.setRole("USER");

        user.setPassword(
            passwordEncoder.encode(user.getPassword())
        );

        User savedUser = userRepository.save(user);

        return ResponseEntity.ok(
            Map.of(
                "message", "Registration successful",
                "id", savedUser.getId()
            )
        );
    }
}
