# CipherVault
A student cybersecurity capstone on data protection: manual file encryption and authenticated decryption in the browser.

## Run
Start a local static server: `python3 -m http.server 8000 --directory dist` then open http://localhost:8000, or deploy `dist/` using an HTTPS static host. No third-party packages, accounts, database or API keys required.

## Use
1. Select Encrypt file, choose one file (up to 20 MiB), enter and confirm a long unique passphrase (at least 12 characters).
2. Encrypt, then download the .cvault file. Keep the original until you verify recovery.
3. Select Decrypt file, choose the .cvault file and enter the original passphrase. Download the recovered file.
4. To test without using personal data, click Use a sample file and choose a demonstration passphrase.

## Design
- AES-GCM with 256-bit key and 128-bit authentication tag.
- Password-derived key using PBKDF2-HMAC-SHA-256, 600,000 iterations, 16-byte random salt.
- Fresh 12-byte random IV. The format is CVLT1 (5 bytes) + salt (16) + IV (12) + authenticated ciphertext/tag. The authenticated header is passed as additional data. The encrypted payload is a 4-byte big-endian UTF-8 filename length, filename, and the original file bytes.
- Files are processed in memory; no backend upload, password storage or automatic modification of original files. The downloaded encrypted file's external filename may reveal its original name; rename it if needed.
- `dist/index.html`, `dist/styles.css`, `dist/crypto.js`, `dist/app.js`.

## Automated tests
Run `node test.cjs` with modern Node.js. Test cases cover text and binary round trips, zero-length input, wrong passphrase, modified ciphertext, malformed input, random salts/IVs, length policy and filename handling.

## Limitations
Educational implementation; not independently audited. Security depends on passphrase randomness, a trusted browser/device and correct handling of backups. The format is specific to this application. Files are limited to 20 MiB because operations run in memory. Losing a passphrase means losing access to that encrypted copy. Do not use the demo passphrase for real files.

## References
- https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams
- https://developer.mozilla.org/en-US/docs/Web/API/Pbkdf2Params

## License
MIT.
