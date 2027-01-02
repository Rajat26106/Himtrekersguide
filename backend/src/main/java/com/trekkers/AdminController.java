
package com.trekkers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.util.Map;
import java.util.Optional;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final BookingRepository bookingRepository;
    private final JavaMailSender mailSender;

    public AdminController(
            BookingRepository bookingRepository,
            JavaMailSender mailSender) {
        this.bookingRepository = bookingRepository;
        this.mailSender = mailSender;
    }

    // Get all bookings
    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // Confirm booking and send email
    @PostMapping("/bookings/{id}/confirm")
    public ResponseEntity<?> confirmBooking(@PathVariable Long id) {

        Optional<Booking> result = bookingRepository.findById(id);

        if (result.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Booking booking = result.get();

        if (!"PENDING".equalsIgnoreCase(booking.getStatus())
                && !"Pending".equalsIgnoreCase(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Booking already processed"));
        }

        booking.setStatus("CONFIRMED");
        bookingRepository.save(booking);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setTo(booking.getEmail());
            message.setSubject("Your Trek Booking is Confirmed!");

            message.setText(
                "Hello " + booking.getName() + ",\n\n" +
                "Congratulations! Your booking has been confirmed.\n\n" +
                "Trek: " + booking.getTrekName() + "\n" +
                "Booking Date: " + booking.getBookingDate() + "\n" +
                "People: " + booking.getPeople() + "\n\n" +
                "Thank you for choosing Himalayan Trekkers Guide!\n\n" +
                "Happy Trekking!"
            );

            mailSender.send(message);

            return ResponseEntity.ok(
                Map.of("message", "Booking confirmed and email sent")
            );

        } catch (Exception e) {
            return ResponseEntity.ok(
                Map.of("message",
                    "Booking confirmed, but email could not be sent")
            );
        }
    }

    // Reject booking and send cancellation email
    @PostMapping("/bookings/{id}/reject")
    public ResponseEntity<?> rejectBooking(@PathVariable Long id) {

        Optional<Booking> result = bookingRepository.findById(id);

        if (result.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Booking booking = result.get();

        if (!"PENDING".equalsIgnoreCase(booking.getStatus())
                && !"Pending".equalsIgnoreCase(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Booking already processed"));
        }

        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setTo(booking.getEmail());
            message.setSubject("Your Trek Booking Has Been Cancelled");

            message.setText(
                "Hello " + booking.getName() + ",\n\n" +
                "We are sorry to inform you that your booking has been cancelled.\n\n" +
                "Trek: " + booking.getTrekName() + "\n" +
                "Booking Date: " + booking.getBookingDate() + "\n" +
                "People: " + booking.getPeople() + "\n\n" +
                "For further assistance, please contact us.\n\n" +
                "Himalayan Trekkers Guide"
            );

            mailSender.send(message);

            return ResponseEntity.ok(
                Map.of("message", "Booking cancelled and email sent")
            );

        } catch (Exception e) {
            return ResponseEntity.ok(
                Map.of("message",
                    "Booking cancelled, but email could not be sent")
            );
        }
    }
}
