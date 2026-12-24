# CloudOps - Incident Management System

CloudOps is a full-stack incident management application developed for the **Frigga Cloud Labs Developer Intern Assessment**.

It enables teams to create, assign, track, update, and manage incidents through a React frontend and a RESTful Node.js API backed by MongoDB.

## Features

### Incident Management
- Create, view, update, and delete incidents.
- Search and filter incidents.
- Pagination and sorting.
- Track incident priorities and statuses.
- Assign reporters and responsible users.

### User Management
- Create users through the REST API.
- Retrieve active users.
- Validate user information.
- Prevent duplicate email addresses.

### Dashboard and Analytics
- Incident status overview.
- Priority distribution chart.
- Seven-day incident trend chart.
- Recent incident information.

### Backend
- RESTful API architecture.
- Request validation using Zod.
- Centralized error handling.
- MongoDB persistence using Mongoose.
- Pagination, filtering, sorting, and text search.
- Health and database readiness endpoints.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Routing | React Router |
| Data fetching | TanStack Query |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Validation | Zod |
| API | REST |

## Project Structure

```text
cloudops/
|-- client/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- pages/
|   |   `-- ...
|   |-- .env.example
|   `-- package.json
|
|-- server/
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- utils/
|   |   `-- validators/
|   `-- package.json
|
|-- .env.example
|-- .gitignore
`-- README.md
```

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB local instance or MongoDB Atlas account

## Installation and Setup

### 1. Clone the repository

```cmd
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd YOUR_REPOSITORY_FOLDER
```

### 2. Configure the backend environment

From the project root:

```cmd
copy .env.example server\.env
```

Update `server\.env` with your MongoDB connection string.

Example:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
```

### 3. Install backend dependencies

```cmd
cd server
npm install
```

### 4. Configure and install frontend dependencies

Open another CMD terminal at the project root:

```cmd
cd client
copy .env.example .env
npm install
```

The frontend environment template contains:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 5. Start the backend

In a terminal:

```cmd
cd server
npm run dev
```

Backend URL: `http://localhost:5000`

### 6. Start the frontend

In another terminal:

```cmd
cd client
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Documentation

All endpoints use the `/api/v1` prefix.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |
| GET | `/ready` | Check database readiness |

### Users

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create a user |
| GET | `/users` | Retrieve active users |

### Incidents

| Method | Endpoint | Description |
|---|---|---|
| POST | `/incidents` | Create an incident |
| GET | `/incidents` | List incidents |
| GET | `/incidents/:id` | Retrieve an incident |
| PATCH | `/incidents/:id` | Update an incident |
| DELETE | `/incidents/:id` | Delete an incident |
| GET | `/incidents/analytics` | Retrieve dashboard analytics |

Incident listing supports pagination, sorting, status and priority filters, category, reporter, assigned user, and text search.

### Incident Priorities

- Low
- Medium
- High
- Critical

### Incident Statuses

- Open
- In Progress
- Resolved
- Closed

Each incident includes a title, description, category, priority, status, reporter, optional assigned user, and timestamps.

## Database

CloudOps uses MongoDB with Mongoose models for users and incidents.

Incident records reference user records for reporter and assigned-user relationships.

MongoDB persistence has been manually verified through incident creation, retrieval, updates, deletion, and refresh.

## Authentication and Security

Authentication and authorization are not implemented in the current version. The API should therefore be treated as an assessment project rather than a production-secured service.

Environment credentials must remain local and must never be committed to GitHub.

## Build

Create a frontend production build:

```cmd
cd client
npm run build
```

Preview the production build:

```cmd
npm run preview
```

## Testing and Validation

Manual end-to-end verification was performed for:

- User creation and retrieval.
- Incident creation, retrieval, updating, and deletion.
- Reporter and assignee selection.
- API integration with the React frontend.
- MongoDB persistence after refresh.
- Dashboard status statistics and analytics display.

The priority sorting and error-handling improvements were reviewed at code level. They have not been independently runtime-tested after modification.

Automated test files are not included in the current repository.

## Code0 AI Development Tool

Code0, a VS Code AI development extension, was used during development. Its suggestions were reviewed against the project source code.

Four development activities were completed:

### Activity 1 - Project Architecture Analysis
- **Task:** Understand the existing application architecture, API flow, database relationships, and potential issues.
- **Code0 usage:** Asked Code0 to inspect the frontend, backend, routes, services, models, and data flow without modifying files.
- **Outcome:** Identified the application architecture, existing functionality, and improvement opportunities.
- **Validation:** Reviewed the findings against the actual project source code.

### Activity 2 - Incident Priority Sorting
- **Task:** Improve incident sorting by priority.
- **Code0 usage:** Asked Code0 to inspect the existing priority sorting implementation and implement severity-based ordering.
- **Outcome:** Updated the incident service to use an explicit priority ranking rather than alphabetical sorting.
- **Validation:** Reviewed the modified service code. Runtime verification after this change is pending.

### Activity 3 - Dashboard Analytics
- **Task:** Improve dashboard analytics by using backend MongoDB aggregation rather than relying on a limited client-side incident list.
- **Code0 usage:** Asked Code0 to design and implement an analytics API using MongoDB aggregation and connect it to the React dashboard.
- **Outcome:** Added priority distribution and seven-day incident trend data through a dedicated analytics endpoint.
- **Validation:** Reviewed the changed backend and frontend files and manually verified the dashboard displaying live incident data.

### Activity 4 - Error Handling and Security
- **Task:** Improve centralized API error handling.
- **Code0 usage:** Asked Code0 to inspect the error middleware and implement safer unexpected-error responses and appropriate request error handling.
- **Outcome:** Added generic responses for server errors, server-side logging, HTTP 413 handling for oversized request bodies, and handling for responses whose headers have already been sent.
- **Validation:** Reviewed the modified error-handling middleware. Runtime verification after this change is pending.

## Screenshots

Add screenshots of the actual running application:

- Dashboard and analytics.
- Incident listing.
- Create incident form.
- Incident details.
- Edit incident form.

## Project Status

Developed for the Frigga Cloud Labs Developer Intern Assessment.
## Screenshots

### Dashboard and Analytics
![Dashboard](screenshots/Dashboard.png)

### Incident Listing
![Incidents](screenshots/Incidents.png)

### Create Incident
![Create Incident](screenshots/Create-Incidents.png)

### Incident Details
![Incident Details](screenshots/Incident-Details.png)

### Form Validation
![Mandatory Fields](screenshots/Mandatory%20Fields.png)

### Incident Overview
![Incident Overview](screenshots/Overview-%20Incidents.png)
