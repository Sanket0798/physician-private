# Backend Integration Guide

This document provides instructions for integrating the React frontend of the Physician Survey Form with a backend service. It outlines the necessary API endpoints, data structures, and authentication mechanisms.

## Base URL

The base URL for all API endpoints is:

```
http://localhost:5000/api
```

## Authentication

The application uses a token-based authentication system. The backend should provide a token upon successful login, which the frontend will store and send with subsequent requests in the `Authorization` header as a Bearer token.

### Endpoints

#### 1. User Login

- **Method:** `POST`
- **URL:** `/auth/login`
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "token": "your-jwt-token",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "role": "ADMIN"
    }
  }
  ```

#### 2. User Registration

- **Method:** `POST`
- **URL:** `/auth/register`
- **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "SALESPERSON"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "message": "User registered successfully. Please wait for admin approval."
  }
  ```

## Admin Dashboard

### Endpoints

#### 1. Get Pending User Registrations

- **Method:** `GET`
- **URL:** `/admin/pending-users`
- **Success Response (200 OK):**
  ```json
  [
    {
      "id": 2,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "SALESPERSON",
      "status": "PENDING"
    }
  ]
  ```

#### 2. Approve User Registration

- **Method:** `PUT`
- **URL:** `/admin/approve-user/:id`
- **Success Response (200 OK):**
  ```json
  {
    "message": "User approved successfully."
  }
  ```

## Form Submission

### Endpoint

#### 1. Submit Survey Form

- **Method:** `POST`
- **URL:** `/form/submit`
- **Request Body:**
  ```json
  {
    "physicianInfo": {
      // ... physician data
    },
    "hospitalData": {
      // ... hospital data
    },
    "additionalInsights": {
      // ... additional insights data
    }
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "message": "Form submitted successfully."
  }
  ```

## Data Handling and Storage

This section describes the data flow between the frontend and backend, how data is managed in the frontend, and provides recommendations for backend data storage.

### Data Flow

The data flow can be summarized as follows:

1.  **User Authentication:** The user logs in, and the backend returns a JWT token. This token is stored in an HTTP-only cookie.
2.  **API Requests:** For every subsequent request to a protected endpoint, the browser automatically sends the token in the cookie.
3.  **Form Data:** When a user fills out a survey, the data is managed by the `useFormLogic` hook. Upon submission, the data is sent to the backend via a `POST` or `PUT` request.
4.  **Data Persistence:** The backend is responsible for storing all data, including user information, survey submissions, and other application data.

### Frontend Data Management

-   **Authentication Data:** The authenticated user's data is stored in the `AuthContext`. This includes the user's ID, name, email, and role.
-   **Form Data:** The survey form data is managed by the `react-hook-form` library. The `useFormLogic` custom hook encapsulates the form's state and logic.
-   **Local Storage:** The `dataStore.js` file suggests the use of `localStorage` for caching or offline capabilities. However, the primary source of truth for data is the backend.

### Backend Data Storage Recommendations

-   **User Data:** Store user information in a `users` table. This table should include columns for `id`, `name`, `email`, `password` (hashed), `role`, and `status` (e.g., `PENDING`, `APPROVED`).
-   **Survey Data:** Store survey submissions in a `surveys` table. This table should have a foreign key relationship to the `users` table to associate each submission with a user. The survey data itself can be stored as a JSON object or in separate columns, depending on the database being used.
-   **Other Data:** Data for hospitals, physicians, patient types, and case types should be stored in their respective tables.

## Error Handling

The backend should send appropriate error responses with a clear error message in the response body. The frontend is configured to display these error messages to the user.

- **Example Error Response (400 Bad Request):**
  ```json
  {
    "error": "Invalid input. Please check the provided data."
  }
  ```

- **Example Error Response (401 Unauthorized):**
  ```json
  {
    "error": "Invalid credentials. Please try again."
  }
  ```
