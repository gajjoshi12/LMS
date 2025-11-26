# Troubleshooting Mobile App Connection

If you are seeing "Network Error" or cannot connect to the backend, please try the following steps:

## 1. Verify Network Connection
- Ensure your phone and computer are on the **SAME Wi-Fi network**.
- Check if your computer's IP address is indeed `172.20.10.2`.
  - Open a terminal on your computer and run `ipconfig`.
  - Look for "IPv4 Address".
  - If it is different, update `src/services/api.js` with the new IP.

## 2. Windows Firewall
- Windows Firewall might be blocking port 8000.
- Try temporarily turning off the firewall or allowing the port.
- To allow the port:
  1. Open "Windows Defender Firewall with Advanced Security".
  2. Click "Inbound Rules".
  3. Click "New Rule...".
  4. Select "Port", click Next.
  5. Select "TCP" and enter "8000" in "Specific local ports".
  6. Select "Allow the connection".
  7. Name it "Django Dev Server".

## 3. Restart Expo
- Sometimes the bundler needs a restart to pick up config changes.
- Press `r` in the terminal running `npx expo start` to reload.
- Or stop it (Ctrl+C) and run `npx expo start --clear` to clear cache.

## 4. Test Backend Accessibility
- Open the browser on your **phone** and go to: `http://172.20.10.2:8000/api/hi/` (if that endpoint exists) or just `http://172.20.10.2:8000/admin/`.
- If you can't load the page on your phone, it's a network/firewall issue.
