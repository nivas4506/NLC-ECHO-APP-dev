@echo off
echo Fixing VSCode certificate issues...
echo.

echo Step 1: Clearing Node.js certificate cache...
npm config set strict-ssl false
npm config set ca ""

echo Step 2: Restarting VSCode TypeScript service...
echo Please restart VSCode manually or reload the window (Ctrl+Shift+P -> "Developer: Reload Window")

echo Step 3: Alternative - Disable JSON schema validation temporarily...
echo You can also disable JSON schema validation in VSCode settings if needed

echo.
echo If the issue persists, try:
echo 1. Close and reopen VSCode
echo 2. Clear VSCode cache: Delete %USERPROFILE%\AppData\Roaming\Code\Cache
echo 3. Check if antivirus is blocking VSCode's network requests

pause