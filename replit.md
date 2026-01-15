# UI Skeleton Project

## Overview
This is a React + TypeScript frontend application using Vite as the build tool. The project is an enterprise-grade UI skeleton with Azure AD (MSAL) authentication integration.

## Tech Stack
- React 18
- TypeScript
- Vite 5
- Material UI (MUI) 5
- Redux Toolkit
- Azure MSAL (Microsoft Authentication Library)
- React Router DOM
- Sass for styling

## Project Structure
```
src/
├── app/             # Main App component and handlers
├── assets/          # Static assets and icons
├── components/      # Reusable UI components
├── config/          # Configuration providers
├── core/            # Core utilities (auth, i18n, routing)
├── pages/           # Page components
├── products/        # Product-specific modules
├── routes/          # Application routes
├── services/        # API services and utilities
├── store/           # Redux store configuration
├── theme/           # MUI theme configuration
└── main.tsx         # Application entry point
```

## Required Environment Variables
The application requires the following environment variables for full functionality:

### Azure AD Authentication (Required)
- `VITE_AZURE_CLIENT_ID` - Azure AD Application Client ID
- `VITE_AZURE_TENENT_ID` - Azure AD Tenant Authority URL
- `VITE_AZURE_REDIRECT` - OAuth redirect URI

### API Configuration
- `VITE_API_URL` - Backend API URL
- `VITE_API_KEY` - API key for backend authentication

### Application Insights (Optional)
- `VITE_APPLICATIONINSIGHTS_CONNECTION_STRING` - Azure App Insights connection
- `VITE_APPLICATIONINSIGHTS_ROLE_NAME` - App Insights role name

### Other Configuration
- `VITE_APP_NAME` - Application name
- `VITE_SITE_NAME` - Site name for branding
- `VITE_ROLES` - User role definitions
- `VITE_ROLES_OBJECT_ID` - Role object IDs
- `VITE_TOAST_AUTOCLOSE` - Toast notification auto-close duration
- `VITE_TOAST_POSITION` - Toast notification position

## Development
The development server runs on port 5000 using Vite.

## Notes
- The app displays a white screen until Azure AD credentials are configured
- Uses @dhx/gantt from a private npm registry (configured in .npmrc)
- Uses legacy-peer-deps for npm install due to dependency conflicts with @material-ui/styles
