package com.trekkers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "https://rajat26106.github.io")
public class BookingController {

    private final BookingRepository bookingRepository;

    public BookingController(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(
            @RequestBody Booking booking) {

        if (booking.getName() == null ||
            booking.getEmail() == null ||
            booking.getTrekName() == null ||
            booking.getBookingDate() == null ||
            booking.getPeople() < 1) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "Please provide valid booking details")
            );
        }

        booking.setStatus("Pending");

        Booking savedBooking = bookingRepository.save(booking);

        return ResponseEntity.ok(Map.of(
            "message", "Booking request submitted successfully!",
            "bookingId", savedBooking.getId(),
            "status", savedBooking.getStatus()
        ));
    }
}
