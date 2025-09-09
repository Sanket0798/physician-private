@echo off
REM Medical Survey System - cURL Test Suite for Windows
REM This batch file runs the bash scripts using Git Bash or WSL

echo === Medical Survey System cURL Test Suite ===
echo.

REM Check if bash is available
where bash >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: bash is not available in PATH
    echo Please install Git Bash or WSL to run these tests
    echo Alternatively, use the individual cURL commands from curl-test-suite.md
    pause
    exit /b 1
)

echo Running comprehensive test suite...
bash src/tests/run-curl-tests.sh

echo.
echo Running permission boundary tests...
bash src/tests/permission-boundary-tests.sh

echo.
echo Running validation boundary tests...
bash src/tests/validation-boundary-tests.sh

echo.
echo === All tests completed ===
echo Check curl-test-results.log for detailed results
pause