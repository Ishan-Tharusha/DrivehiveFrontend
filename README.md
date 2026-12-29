# DriveHive Frontend

The React frontend for DriveHive, a vehicle and driver management application. It provides public-facing pages and authenticated dashboard workflows for managing users, vehicles, drivers, employees, packages, payments, attendance, expenses, and feedback.

## Tech Stack
- React
- React Router
- Vite
- Axios
- React Context API
- React Toastify and SweetAlert2
- jsPDF and html2canvas
- XLSX

## Getting Started

**Prerequisites:** Node.js and npm. The DriveHive backend should also be configured and running.

```bash
git clone https://github.com/Ishan-Tharusha/DrivehiveFrontend.git
cd DrivehiveFrontend
npm install
npm run dev
```

Open the local URL printed by Vite. The current application source configures the API base URL as `http://localhost:5000`; make sure the backend is available at that address or update the configuration for your environment.

## Available Scripts
- `npm run dev` — start the Vite development server.
- `npm run build` — create a production build.
- `npm run lint` — run ESLint.
- `npm run preview` — preview the production build.

## Project Structure
- `src/pages/` — public pages and dashboard pages.
- `src/components/` — reusable UI components.
- `src/context/` — user context and route protection.
- `src/helper/` — shared helper functions.
- `src/App.jsx` — application routes and API client configuration.