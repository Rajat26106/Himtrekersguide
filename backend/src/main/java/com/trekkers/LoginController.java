
package com.trekkers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "https://rajat26106.github.io")
public class LoginController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LoginController(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
        @RequestBody Map<String, String> data
    ) {
        String email = data.get("email");
        String password = data.get("password");

        if (email == null || password == null ||
            email.isBlank() || password.isBlank()) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Email and password required")
            );
        }

        User user = userRepository
            .findByEmail(email.trim())
            .orElse(null);

        if (user == null ||
            !passwordEncoder.matches(
                password, user.getPassword()
            )) {
            return ResponseEntity.status(401).body(
                Map.of("message", "Invalid email or password")
            );
        }

        String token = jwtService.generateToken(
            user.getEmail(),
            user.getRole()
        );

        return ResponseEntity.ok(
            Map.of(
                "message", "Login successful",
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "token", token
            )
        );
    }
}
