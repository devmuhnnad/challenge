@echo off
echo ===================================
echo Price Drop Notifier - Quick Start
echo ===================================
echo.

echo [1/4] Installing dependencies...
call npm install

echo.
echo [2/4] Building widget...
cd widget
call npm run build
cd ..

echo.
echo [3/4] Building server...
cd server
call npm run build
cd ..

echo.
echo [4/4] Building userscript...
cd userscript
call npm run build
cd ..

echo.
echo ===================================
echo ✅ Build Complete!
echo ===================================
echo.
echo Next steps:
echo   1. Start server: cd server ^&^& npm start
echo   2. Open demo: Open demo/index.html in browser
echo   3. Install userscript: Copy userscript/dist/price-drop-injector.user.js to TamperMonkey
echo.
echo Server endpoints:
echo   - Widget: http://localhost:3000/assets/price-drop-widget.min.js
echo   - Embed:  http://localhost:3000/embed/price-drop.html
echo   - API:    http://localhost:3000/subscribe-price-drop
echo.
pause
