
package com.trekkers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class LoginController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public LoginController(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> data) {

        String email = data.get("email");
        String password = data.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email and password required"));
        }

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null ||
            !passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401)
                .body(Map.of("message", "Invalid email or password"));
        }

       return ResponseEntity.ok(Map.of(
    "message", "Credentials verified",
    "name", user.getName(),
    "email", user.getEmail()
)); 
    }
}
