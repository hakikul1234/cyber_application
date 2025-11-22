# **App Name**: CyberWatch Enforcement

## Core Features:

- Police Login: JWT-based authentication for police login with secure HttpOnly cookie storage. (No signup required)
- Video Upload: Allow video upload from mobile camera or user's system for violation detection.
- Violation Detection: Detect vehicles and estimate their speed using OpenCV from video frames.
- Vehicle Classification: Identify vehicle types using YOLOv8 to categorize detected vehicles.
- Speed Limit Check: Check the speed to see if the car went faster than configured limit
- Violation Storage: Save detected violation data including video clip, vehicle type, timestamp, and speed to a database.
- Alert System: Send alerts to police stations, including violation records and video clips, through a backend endpoint.
- Dashboard Display: Display a list of detected violation events with video preview, vehicle type, speed, and timestamp in a user-friendly table or list format.

## Style Guidelines:

- Primary color: Neon Green (#39FF14) to give a Cyberpunk feeling to the app.
- Background color: Dark Black (#000000) to make the Neon colors pop up and the Cyberpunk feel even stronger.
- Accent color: Electric Blue (#007FFF) to give the app the perfect Cyberpunk look.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines and 'Inter' (sans-serif) for body text.
- Use neon-outlined icons for navigation and interactive elements.
- Implement a fully responsive layout with smooth transitions and glass panel effects for cards.
- Add smooth hover effects and subtle animations for UI components.