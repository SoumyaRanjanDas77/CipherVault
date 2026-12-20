
# CipherVault – File Encryption and Decryption Tool

## Overview
CipherVault is a cybersecurity capstone project designed to protect sensitive files through password-based encryption and decryption. The application processes files locally in the browser without uploading them to a server.

## Features
- AES-256-GCM file encryption
- Password-based file decryption
- PBKDF2-SHA-256 key derivation
- Encrypted file download
- File integrity verification
- Incorrect passphrase detection
- Passphrase confirmation and validation
- Responsive user interface
- Support for files up to 20 MiB
- Local processing without database storage

## Technology Stack
- HTML5
- CSS3
- JavaScript
- Web Crypto API
- Node.js (automated testing)

## How to Run

1. Clone or download this repository.
2. Open the project directory in VS Code.
3. Run the following command:

   python3 -m http.server 8000 --directory dist

4. Open http://localhost:8000 in a web browser.

## How to Use

### Encryption
1. Select a file.
2. Enter and confirm a strong passphrase.
3. Click Encrypt File.
4. Download the encrypted .cvault file.

### Decryption
1. Select the encrypted .cvault file.
2. Enter the original passphrase.
3. Click Decrypt File.
4. Download the recovered file.

## Testing
Run `node test.cjs` to execute the automated tests.

## Future Scope
- Support for larger files
- Mobile application development
- Advanced passphrase recommendations
- Independent security auditing
- Improved accessibility

## Developer
**Soumya Ranjan Das**

Cyber Security Capstone Project  
Lenovo LEAP NextGen Scholar Program

## Disclaimer
This project is developed for educational purposes and has not undergone an independent security audit.

## License
MIT License
