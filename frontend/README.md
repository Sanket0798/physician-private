# Physician Survey Form - React Frontend

This project is a React-based web application designed for conducting surveys among physicians. It provides a user-friendly interface for filling out survey forms, which include various sections like Physician Information, Hospital Data, and Additional Insights. The application is built with modern web technologies, ensuring a responsive and efficient user experience.

## Key Features

- **User Authentication:** Secure login for different user roles (Admin, Salesperson, Zonal Manager).
- **Role-Based Access Control:** Different dashboards and functionalities based on user roles.
- **Dynamic Survey Forms:** Multi-step forms with validation and progress tracking.
- **Data Visualization:** Analytics dashboard to view and analyze survey data.
- **Search and Filter:** Easily search and filter survey data.
- **Responsive Design:** The application is designed to work on various devices and screen sizes.

## Tech Stack

- **React:** A JavaScript library for building user interfaces.
- **Vite:** A fast build tool and development server for modern web projects.
- **React Router:** For handling routing within the application.
- **React Hook Form:** For managing form state and validation.
- **Zod:** For schema validation.
- **Axios:** For making HTTP requests to the backend.
- **Tailwind CSS:** A utility-first CSS framework for styling.
- **Radix UI:** For building accessible UI components.
- **Sonner:** For displaying toast notifications.

## Project Structure

The project is organized into the following directories:

- **`src/`**: Contains the main source code of the application.
  - **`api/`**: Contains the Axios instance for making API requests.
  - **`assets/`**: Contains static assets like images and SVGs.
  - **`components/`**: Contains reusable UI components.
    - **`form/`**: Contains the different sections of the survey form.
    - **`ui/`**: Contains generic UI components like buttons, inputs, etc.
  - **`contexts/`**: Contains React contexts for state management.
  - **`data/`**: Contains mock data for development.
  - **`hooks/`**: Contains custom React hooks.
  - **`lib/`**: Contains utility functions and data store logic.
  - **`pages/`**: Contains the main pages of the application.

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/your_username/physician-survey-form-react.git
   ```
2. Install NPM packages
   ```sh
   npm install
   ```
3. Start the development server
   ```sh
   npm run dev
   ```
The application will be available at `http://localhost:5173`.

## Building for Production

To create a production build, run the following command:

```sh
npm run build
```

This will create a `dist` directory with the optimized and minified files for deployment.

## Linting

To run the linter and check for code quality, use the following command:

```sh
npm run lint
```
