# Dashboard Frontend Documentation

## Overview

This project is a modern, modular dashboard frontend built with React, Next.js, and TypeScript. It provides a user interface for managing data, users, and processing jobs, with real-time feedback and analytics.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Key Features](#key-features)
3. [Core Components](#core-components)
4. [State Management](#state-management)
5. [Authentication](#authentication)
6. [API Integration](#api-integration)
7. [UI Patterns](#ui-patterns)
8. [Data Handling](#data-handling)
9. [Utilities](#utilities)
10. [How to Run](#how-to-run)
11. [Contributing](#contributing)

---

## Project Structure

```
src/
  app/                # Next.js app directory (routing, pages, layouts)
  components/         # Reusable UI components (Button, Dialog, Table, etc.)
  data/               # Static and mock data (e.g., overview-data.ts)
  lib/                # Utilities, hooks, and state management
  middleware.ts       # Next.js middleware
```

---

## Key Features

- **User Authentication**: Integrated with Clerk for secure user management.
- **Data Table**: Modular, customizable tables for displaying and managing data.
- **Dialogs & Modals**: For user actions like adding users, viewing logs, and confirming deletions.
- **Real-Time Feedback**: Toast notifications and progress indicators.
- **Analytics**: Visualizations using charts and progress components.
- **Responsive Design**: Mobile-friendly layouts and components.

---

## Core Components

### Dialogs & Modals

- **ProcessDialog**: Start processing jobs, configure parameters.
- **ViewLogsDialog**: View and auto-refresh job logs and metrics.
- **DeleteDialog**: Confirm and execute deletions.
- **ModalAddWorkspace**: Add new workspaces/instances.
- **ModalAddUser**: Invite users to a workspace.

### Data Table

- **DataTableRowActions**: Row-level actions (view, process, delete).
- **DataTableViewOptions**: Table customization and view options.

### UI Elements

- **Button, Input, Label, ProgressBar, ProgressCircle**: Standardized UI controls.
- **Toast/Toaster**: Notification system for user feedback.
- **Popover, Dropdown, RadioCard**: Advanced input and selection controls.

### Navigation

- **UserProfile**: User settings and profile menu.
- **CommandBar**: Quick command palette for navigation and actions.

---

## State Management

- **Zustand** (`useUserStore`, `useContainer`, `useRefresh`, `useSasStore`): Lightweight state management for user, container, and UI state.
- **React Context**: Used for list context in table view options.

---

## Authentication

- **Clerk Integration**: Handles user sign-in, sign-up, and session management.
- **useAuth Hook**: Access user authentication state throughout the app.

---

## API Integration

- **Axios**: Used for all HTTP requests to backend APIs.
- **Endpoints**:
  - `/api/metrics`: Fetch job metrics and logs.
  - `/api/process`: Start processing jobs.
  - `/api/delete`: Delete jobs/files.
  - `/api/find-file`, `/api/stats`, `/api/checkContainer`, `/init`: Container and file management.

---

## UI Patterns

- **Dialogs/Modals**: All major actions are confirmed or configured via dialogs.
- **Toasts**: Feedback for all user actions (success, error, info).
- **Progress Indicators**: Real-time updates for long-running tasks.
- **Responsive Layouts**: Uses Tailwind CSS for styling and responsiveness.

---

## Data Handling

- **Static Data**: `overview-data.ts` contains mock analytics data for dashboard charts.
- **Dynamic Data**: Fetched via API and stored in component or global state.

---

## Utilities

- **`lib/utils.ts`**: Utility functions for classnames, focus management, etc.
- **`lib/useToast.tsx`**: Custom hook and reducer for toast notifications.
- **`lib/getUser.ts`**: Helper for fetching current user data.

---

## How to Run

1. **Install dependencies**:
   ```sh
   npm install
   ```
2. **Set environment variables** in `.env.local` (see `.env.example` if present).
3. **Run the development server**:
   ```sh
   npm run dev
   ```
4. **Open** [http://localhost:3000](http://localhost:3000) in your browser.

---

## Contributing

- Fork the repository and create a feature branch.
- Follow the existing code style and naming conventions.
- Submit a pull request with a clear description of your changes.

---

## License

This project is licensed under the MIT License.

---