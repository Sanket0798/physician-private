# Medical Survey System - PowerShell cURL Test Suite
# This script runs comprehensive tests for all API endpoints using PowerShell

param(
    [string]$BaseUrl = "http://localhost:3000",
    [string]$LogFile = "curl-test-results.log"
)

# Initialize test results
$TestResults = @()
$PassCount = 0
$FailCount = 0

# Helper function to log test results
function Write-TestResult {
    param(
        [string]$TestName,
        [string]$Status,
        [string]$Response = ""
    )
    
    $Result = [PSCustomObject]@{
        TestName = $TestName
        Status = $Status
        Response = $Response
        Timestamp = Get-Date
    }
    
    $script:TestResults += $Result
    
    if ($Status -eq "PASS") {
        Write-Host "✓ PASS: $TestName" -ForegroundColor Green
        $script:PassCount++
    } else {
        Write-Host "✗ FAIL: $TestName" -ForegroundColor Red
        if ($Response) {
            Write-Host "  Response: $Response" -ForegroundColor Yellow
        }
        $script:FailCount++
    }
}

# Helper function to make HTTP requests
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Endpoint,
        [string]$Body = "",
        [hashtable]$Headers = @{}
    )
    
    $Uri = "$BaseUrl$Endpoint"
    $DefaultHeaders = @{
        "Content-Type" = "application/json"
    }
    
    $AllHeaders = $DefaultHeaders + $Headers
    
    try {
        if ($Body) {
            $Response = Invoke-RestMethod -Uri $Uri -Method $Method -Body $Body -Headers $AllHeaders -ErrorAction Stop
        } else {
            $Response = Invoke-RestMethod -Uri $Uri -Method $Method -Headers $AllHeaders -ErrorAction Stop
        }
        return @{
            Success = $true
            Data = $Response
            StatusCode = 200
        }
    } catch {
        $StatusCode = $_.Exception.Response.StatusCode.value__
        $ErrorResponse = $_.Exception.Response
        
        try {
            $ErrorBody = $_.ErrorDetails.Message | ConvertFrom-Json
        } catch {
            $ErrorBody = $_.ErrorDetails.Message
        }
        
        return @{
            Success = $false
            Data = $ErrorBody
            StatusCode = $StatusCode
        }
    }
}

Write-Host "=== Medical Survey System PowerShell cURL Test Suite ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: SuperAdmin Login
Write-Host "1. Testing SuperAdmin Authentication..." -ForegroundColor Blue

$LoginBody = @{
    email = "admin@medicalsystem.com"
    password = "admin123"
} | ConvertTo-Json

$LoginResult = Invoke-ApiRequest -Method "POST" -Endpoint "/auth/login" -Body $LoginBody

if ($LoginResult.Success -and $LoginResult.Data.token) {
    $SuperAdminToken = $LoginResult.Data.token
    Write-TestResult -TestName "SuperAdmin Login" -Status "PASS"
    Write-Host "SuperAdmin Token obtained: $($SuperAdminToken.Substring(0, 20))..." -ForegroundColor Green
} else {
    Write-TestResult -TestName "SuperAdmin Login" -Status "FAIL" -Response $LoginResult.Data
    Write-Host "Cannot proceed without SuperAdmin token. Exiting." -ForegroundColor Red
    exit 1
}

# Test 2: Check Email (Non-existing)
Write-Host "2. Testing Email Check (Non-existing)..." -ForegroundColor Blue

$TestEmail = "curltest$(Get-Date -Format 'yyyyMMddHHmmss')@example.com"
$EmailCheckBody = @{
    email = $TestEmail
} | ConvertTo-Json

$EmailCheckResult = Invoke-ApiRequest -Method "POST" -Endpoint "/auth/checkEmail" -Body $EmailCheckBody

if ($EmailCheckResult.Success -and $EmailCheckResult.Data.exists -eq $false) {
    Write-TestResult -TestName "Email Check (Non-existing)" -Status "PASS"
} else {
    Write-TestResult -TestName "Email Check (Non-existing)" -Status "FAIL" -Response $EmailCheckResult.Data
}

# Test 3: User Registration
Write-Host "3. Testing User Registration..." -ForegroundColor Blue

$RegisterBody = @{
    email = $TestEmail
    firstName = "PowerShell"
    lastName = "Test"
    phone = "1234567890"
} | ConvertTo-Json

$RegisterResult = Invoke-ApiRequest -Method "POST" -Endpoint "/auth/register" -Body $RegisterBody

if ($RegisterResult.Success -and $RegisterResult.Data.user_id) {
    $PendingUserId = $RegisterResult.Data.user_id
    Write-TestResult -TestName "User Registration" -Status "PASS"
    Write-Host "Pending User ID: $PendingUserId" -ForegroundColor Green
} else {
    Write-TestResult -TestName "User Registration" -Status "FAIL" -Response $RegisterResult.Data
}

# Test 4: Get All Users (SuperAdmin)
Write-Host "4. Testing Get All Users (SuperAdmin)..." -ForegroundColor Blue

$AuthHeaders = @{
    "Authorization" = "Bearer $SuperAdminToken"
}

$UsersResult = Invoke-ApiRequest -Method "GET" -Endpoint "/users/all" -Headers $AuthHeaders

if ($UsersResult.Success) {
    Write-TestResult -TestName "Get All Users (SuperAdmin)" -Status "PASS"
} else {
    Write-TestResult -TestName "Get All Users (SuperAdmin)" -Status "FAIL" -Response $UsersResult.Data
}

# Test 5: Approve User
if ($PendingUserId) {
    Write-Host "5. Testing User Approval..." -ForegroundColor Blue
    
    $ApproveBody = @{
        userId = $PendingUserId
        role = "SalesPerson"
    } | ConvertTo-Json
    
    $ApproveResult = Invoke-ApiRequest -Method "PUT" -Endpoint "/users/approve" -Body $ApproveBody -Headers $AuthHeaders
    
    if ($ApproveResult.Success -and $ApproveResult.Data.password) {
        $GeneratedPassword = $ApproveResult.Data.password
        Write-TestResult -TestName "User Approval" -Status "PASS"
        Write-Host "Generated Password: $GeneratedPassword" -ForegroundColor Green
    } else {
        Write-TestResult -TestName "User Approval" -Status "FAIL" -Response $ApproveResult.Data
    }
}

# Test 6: Login with Approved User
if ($GeneratedPassword) {
    Write-Host "6. Testing Approved User Login..." -ForegroundColor Blue
    
    $UserLoginBody = @{
        email = $TestEmail
        password = $GeneratedPassword
    } | ConvertTo-Json
    
    $UserLoginResult = Invoke-ApiRequest -Method "POST" -Endpoint "/auth/login" -Body $UserLoginBody
    
    if ($UserLoginResult.Success -and $UserLoginResult.Data.token) {
        $SalesPersonToken = $UserLoginResult.Data.token
        Write-TestResult -TestName "Approved User Login" -Status "PASS"
        Write-Host "SalesPerson Token obtained: $($SalesPersonToken.Substring(0, 20))..." -ForegroundColor Green
    } else {
        Write-TestResult -TestName "Approved User Login" -Status "FAIL" -Response $UserLoginResult.Data
    }
}

# Test 7: Create Physician (SuperAdmin)
Write-Host "7. Testing Create Physician (SuperAdmin)..." -ForegroundColor Blue

$PhysicianBody = @{
    name = "Dr. PowerShell Test"
    specialty = "Test Specialty"
    email = "dr.pstest@hospital.com"
    phone = "1234567890"
} | ConvertTo-Json

$PhysicianResult = Invoke-ApiRequest -Method "POST" -Endpoint "/physicians/create" -Body $PhysicianBody -Headers $AuthHeaders

if ($PhysicianResult.Success -and $PhysicianResult.Data.physician_id) {
    $PhysicianId = $PhysicianResult.Data.physician_id
    Write-TestResult -TestName "Create Physician (SuperAdmin)" -Status "PASS"
    Write-Host "Physician ID: $PhysicianId" -ForegroundColor Green
} else {
    Write-TestResult -TestName "Create Physician (SuperAdmin)" -Status "FAIL" -Response $PhysicianResult.Data
}

# Test 8: Create Hospital (SuperAdmin)
Write-Host "8. Testing Create Hospital (SuperAdmin)..." -ForegroundColor Blue

$HospitalBody = @{
    name = "PowerShell Test Hospital"
    address = "123 Test Street"
    city = "Test City"
    state = "TS"
    pincode = "12345"
    email = "test@pshospital.com"
    phone = "5551234567"
} | ConvertTo-Json

$HospitalResult = Invoke-ApiRequest -Method "POST" -Endpoint "/hospitals/create" -Body $HospitalBody -Headers $AuthHeaders

if ($HospitalResult.Success -and $HospitalResult.Data.hospital_id) {
    $HospitalId = $HospitalResult.Data.hospital_id
    Write-TestResult -TestName "Create Hospital (SuperAdmin)" -Status "PASS"
    Write-Host "Hospital ID: $HospitalId" -ForegroundColor Green
} else {
    Write-TestResult -TestName "Create Hospital (SuperAdmin)" -Status "FAIL" -Response $HospitalResult.Data
}

# Test 9: Permission Boundary - SalesPerson tries to access users (Should Fail)
if ($SalesPersonToken) {
    Write-Host "9. Testing Permission Boundary (SalesPerson accessing users)..." -ForegroundColor Blue
    
    $SalesPersonHeaders = @{
        "Authorization" = "Bearer $SalesPersonToken"
    }
    
    $PermissionResult = Invoke-ApiRequest -Method "GET" -Endpoint "/users/all" -Headers $SalesPersonHeaders
    
    if (-not $PermissionResult.Success -and $PermissionResult.StatusCode -eq 403) {
        Write-TestResult -TestName "Permission Boundary Test" -Status "PASS"
    } else {
        Write-TestResult -TestName "Permission Boundary Test" -Status "FAIL" -Response "Expected 403, got $($PermissionResult.StatusCode)"
    }
}

# Test 10: Create Survey Form (SalesPerson)
if ($SalesPersonToken -and $PhysicianId -and $HospitalId) {
    Write-Host "10. Testing Create Survey Form (SalesPerson)..." -ForegroundColor Blue
    
    $SurveyBody = @{
        physician_id = $PhysicianId
        hospital_id = $HospitalId
        no_of_patients_in_month = 100
        no_of_bmt_patients = 20
        no_of_cml_patients = 25
        no_of_aml_patients = 15
        no_of_all_patients = 10
        no_of_mds_patients = 8
        no_of_et_patients = 5
        no_of_pv_patients = 7
        no_of_mf_patients = 3
        percentage_dasatinib_usage = 45.5
        percentage_imatinib_usage = 35.2
        percentage_nilotinib_usage = 19.3
        percentage_bosutinib_usage = 0.0
        percentage_ponatinib_usage = 0.0
        percentage_asciminib_usage = 0.0
        status = "draft"
    } | ConvertTo-Json
    
    $SurveyResult = Invoke-ApiRequest -Method "POST" -Endpoint "/surveyForms/create" -Body $SurveyBody -Headers $SalesPersonHeaders
    
    if ($SurveyResult.Success -and $SurveyResult.Data.id) {
        $SurveyId = $SurveyResult.Data.id
        Write-TestResult -TestName "Create Survey Form (SalesPerson)" -Status "PASS"
        Write-Host "Survey ID: $SurveyId" -ForegroundColor Green
    } else {
        Write-TestResult -TestName "Create Survey Form (SalesPerson)" -Status "FAIL" -Response $SurveyResult.Data
    }
}

# Test 11: Invalid Token Test
Write-Host "11. Testing Invalid Token..." -ForegroundColor Blue

$InvalidHeaders = @{
    "Authorization" = "Bearer invalid_token_here"
}

$InvalidTokenResult = Invoke-ApiRequest -Method "GET" -Endpoint "/users/all" -Headers $InvalidHeaders

if (-not $InvalidTokenResult.Success -and $InvalidTokenResult.StatusCode -eq 401) {
    Write-TestResult -TestName "Invalid Token Test" -Status "PASS"
} else {
    Write-TestResult -TestName "Invalid Token Test" -Status "FAIL" -Response "Expected 401, got $($InvalidTokenResult.StatusCode)"
}

# Test 12: Missing Token Test
Write-Host "12. Testing Missing Token..." -ForegroundColor Blue

$MissingTokenResult = Invoke-ApiRequest -Method "GET" -Endpoint "/users/all"

if (-not $MissingTokenResult.Success -and $MissingTokenResult.StatusCode -eq 401) {
    Write-TestResult -TestName "Missing Token Test" -Status "PASS"
} else {
    Write-TestResult -TestName "Missing Token Test" -Status "FAIL" -Response "Expected 401, got $($MissingTokenResult.StatusCode)"
}

# Test 13: Data Validation Test (Invalid Email)
Write-Host "13. Testing Data Validation (Invalid Email)..." -ForegroundColor Blue

$InvalidEmailBody = @{
    email = "invalid-email-format"
    firstName = "Test"
    lastName = "User"
} | ConvertTo-Json

$ValidationResult = Invoke-ApiRequest -Method "POST" -Endpoint "/auth/register" -Body $InvalidEmailBody

if (-not $ValidationResult.Success -and $ValidationResult.StatusCode -eq 400) {
    Write-TestResult -TestName "Data Validation (Invalid Email)" -Status "PASS"
} else {
    Write-TestResult -TestName "Data Validation (Invalid Email)" -Status "FAIL" -Response "Expected 400, got $($ValidationResult.StatusCode)"
}

# Final Summary
Write-Host ""
Write-Host "=== Test Summary ===" -ForegroundColor Cyan
$TotalTests = $PassCount + $FailCount
Write-Host "Total Tests: $TotalTests" -ForegroundColor Blue
Write-Host "Passed: $PassCount" -ForegroundColor Green
Write-Host "Failed: $FailCount" -ForegroundColor Red

# Save results to log file
$TestResults | ConvertTo-Json -Depth 3 | Out-File -FilePath $LogFile -Encoding UTF8
Write-Host ""
Write-Host "Detailed results saved to: $LogFile" -ForegroundColor Yellow
Write-Host "Test completed at: $(Get-Date)" -ForegroundColor Yellow

if ($FailCount -gt 0) {
    Write-Host ""
    Write-Host "Some tests failed. Check the log file for details." -ForegroundColor Red
    exit 1
} else {
    Write-Host ""
    Write-Host "All tests passed!" -ForegroundColor Green
    exit 0
}