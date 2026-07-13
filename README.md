# PassPro

## Project Overview
PassPro is a premium password generation and analysis web application designed to feel like a polished SaaS product. It combines crypto-grade generation, entropy analysis, history tracking, and a modern glassmorphism interface to deliver an elegant security experience.

## Features
- Generate random passwords with crypto.getRandomValues()
- Analyze password length, entropy, and complexity
- Save and manage the last 20 generated passwords in local storage
- Export history as TXT or JSON
- Responsive, mobile-first UI with animated glassmorphism design
- Installable as a PWA and accessible offline-ready experience

## Screenshots
Add screenshots to the assets/screenshots folder to showcase the experience.

## Installation
1. Open the project folder.
2. Launch a static server from the root, for example:
   - Python: `python -m http.server 8000`
   - VS Code Live Server
3. Open `http://localhost:8000` in your browser.

## Folder Structure
- index.html
- style.css
- script.js
- animations.js
- security.js
- storage.js
- theme.js
- manifest.json
- robots.txt
- README.md
- assets/icons
- assets/images
- assets/fonts
- assets/sounds
- assets/screenshots

## How It Works
PassPro uses the browser's Web Crypto API to generate strong random selections for password character pools, then evaluates the output using entropy and strength heuristics.

## Security Features
- Uses crypto.getRandomValues() rather than Math.random()
- Enforces at least one character from the enabled categories where possible
- Provides strength estimation and crack-time guidance
- Supports secure passphrase-style output and custom word variants

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Local Storage
- Web App Manifest

## Future Scope
- QR code sharing
- Web share targeting
- Server-side encryption for history backup
- Password score benchmarking

## License
MIT

## Developer Information
Built by SecureVault Labs for premium, privacy-first password experiences.
