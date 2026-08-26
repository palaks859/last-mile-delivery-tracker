package com.lastmile.controller;

import com.lastmile.model.User;
import com.lastmile.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(originPatterns = {
    "http://localhost:8443",
    "http://172.25.229.223:8443",
    "http://172.25.218.9:8443"
})
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            User user = authService.register(
                    request.name(),
                    request.email(),
                    request.password(),
                    request.role(),
                    request.phone()
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Registration successful",
                    "id", user.getId(),
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        return authService.login(request.email(), request.password())
                .map(user -> ResponseEntity.ok(Map.of(
                        "message", "Login successful",
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                )))
                .orElseGet(() -> ResponseEntity.status(401).body(
                        Map.of("message", "Invalid email or password")
                ));
    }

    public record RegisterRequest(
            String name,
            String email,
            String password,
            String role,
            String phone
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}
}
