# Incident Tracker Mini App

A full-stack web application for managing production incidents with server-side pagination, filtering, sorting, and CRUD operations.

## Project Structure

```
incident-tracker-app/
├── backend/          # Express.js REST API
├── frontend/         # React + Vite web application
└── README.md
```

## Features

- **Create Incidents**: Add new incidents with validation
- **Incident List**: Paginated table view with server-side pagination
- **Search & Filter**: Debounced search by title/summary, filter by severity, status, and service
- **Sorting**: Click column headers to sort by creation date, title, service, severity, or status
- **Incident Details**: View full incident details and update incident information
- **Status Management**: Update incident status (OPEN → MITIGATED → RESOLVED)
- **Database Seeding**: Pre-populated with 200 sample incidents
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **Database**: SQLite3
- **Port**: 3001

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Port**: 3000

## Setup & Installation

### Prerequisites
- Node.js (v16 or higher)
- npm

### Backend Setup

```bash
cd backend
npm install
npm start
```

The backend server will start on `http://localhost:3001` and automatically:
- Create the SQLite database if it doesn't exist
- Create the incidents table with proper indexes
- Seed the database with 200 sample incidents on first run

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000` and proxies API requests to the backend.

## API Overview

### GET /api/incidents
Fetch incidents with pagination, filtering, and sorting.

**Query Parameters:**
- `page` (default: 1) - Page number for pagination
- `limit` (default: 10) - Number of incidents per page
- `search` - Search in title and summary fields (debounced on frontend)
- `severity` - Filter by SEV1, SEV2, SEV3, or SEV4
- `status` - Filter by OPEN, MITIGATED, or RESOLVED
- `service` - Filter by service name
- `sort` (default: createdAt) - Field to sort by: createdAt, updatedAt, title, severity, status, service
- `order` (default: DESC) - Sort order: ASC or DESC

**Response:**
```json
{
  "data": [
    {
      "id": "uuid-string",
      "title": "API response time degradation",
      "service": "API",
      "severity": "SEV2",
      "status": "OPEN",
      "owner": "Alice",
      "summary": "High latency observed...",
      "createdAt": "2024-02-17T10:00:00.000Z",
      "updatedAt": "2024-02-17T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 200,
    "totalPages": 20
  }
}
```

### GET /api/incidents/:id
Get a specific incident by ID.

**Response:**
```json
{
  "id": "uuid-string",
  "title": "API response time degradation",
  "service": "API",
  "severity": "SEV2",
  "status": "OPEN",
  "owner": "Alice",
  "summary": "High latency observed...",
  "createdAt": "2024-02-17T10:00:00.000Z",
  "updatedAt": "2024-02-17T10:30:00.000Z"
}
```

### POST /api/incidents
Create a new incident.

**Request Body:**
```json
{
  "title": "API response time degradation",
  "service": "API",
  "severity": "SEV2",
  "status": "OPEN",
  "owner": "Alice",
  "summary": "High latency observed in API endpoints"
}
```

**Validation:**
- `title`, `service`, `severity` are required
- `severity` must be SEV1, SEV2, SEV3, or SEV4
- `status` defaults to OPEN if not provided
- `owner` and `summary` are optional

### PATCH /api/incidents/:id
Update an incident.

**Request Body (all fields optional):**
```json
{
  "title": "Updated title",
  "severity": "SEV1",
  "status": "MITIGATED",
  "owner": "Bob",
  "summary": "Updated summary"
}
```

### GET /api/health
Health check endpoint.

## Data Model

```
incidents
├── id (UUID, primary key)
├── title (TEXT, required)
├── service (TEXT, required)
├── severity (TEXT, required - SEV1/SEV2/SEV3/SEV4)
├── status (TEXT, required - OPEN/MITIGATED/RESOLVED)
├── owner (TEXT, optional)
├── summary (TEXT, optional)
├── createdAt (ISO 8601 timestamp)
└── updatedAt (ISO 8601 timestamp)

Indexes:
- status
- service
- severity
- createdAt
```

## Design Decisions & Trade-offs

### 1. **SQLite over PostgreSQL**
**Decision**: Use SQLite for simplicity and portability.
- **Tradeoff**: SQLite doesn't scale as well as PostgreSQL, but it's sufficient for this assignment and requires no external database setup.
- **Benefit**: Works out-of-the-box, database file is included in the repository for easy testing.

### 2. **Server-side Pagination & Filtering**
**Decision**: All pagination, filtering, and sorting happens on the backend.
- **Benefit**: Efficient querying of large datasets (200+ records), reduced data transfer.
- **Tradeoff**: More complex backend queries, but prevents loading entire datasets into memory.

### 3. **Debounced Search on Frontend**
**Decision**: Search input has a 300ms debounce before hitting the API.
- **Benefit**: Reduces unnecessary API calls while user is typing, better performance.
- **Implementation**: Using React's useEffect cleanup pattern.

### 4. **Component-based React Architecture**
**Decision**: Split UI into reusable components (IncidentList, IncidentDetail, CreateIncident).
- **Benefit**: Better code organization, maintainability, and future extensibility.
- **Structure**: Each component has its own CSS file for scoped styling.

### 5. **UUID for Incident IDs**
**Decision**: Use UUID v4 instead of auto-increment integers.
- **Benefit**: Better for distributed systems, prevents ID guessing, more secure.
- **Tradeoff**: Slightly larger storage, harder to reason about for humans.

### 6. **Vite over Create React App**
**Decision**: Use Vite for frontend bundling.
- **Benefit**: Faster development server, instant HMR, smaller bundle size.
- **Tradeoff**: Less stable than CRA, but cutting-edge tooling.

### 7. **Axios over Fetch API**
**Decision**: Use Axios for HTTP requests.
- **Benefit**: Cleaner API, automatic request/response interceptors, built-in timeout support.

### 8. **ES Modules**
**Decision**: Use ES modules for both backend and frontend.
- **Benefit**: Modern JavaScript standard, better tree-shaking, consistent across the stack.
- **Tradeoff**: Requires Node.js support, slightly more complex configuration.

## Improvements for Production

### Backend
1. **Authentication & Authorization**
   - Add JWT-based authentication
   - Role-based access control (RBAC) for incident management
   - Audit trail for changes

2. **Pagination Optimization**
   - Implement cursor-based pagination for better performance with large datasets
   - Cache frequently accessed pages

3. **Full-text Search**
   - Implement full-text search using SQLite FTS5 for better search performance
   - Support advanced search operators

4. **Real-time Updates**
   - Add WebSocket support for real-time incident updates
   - Implement pub/sub pattern for collaborative incident management

5. **Validation & Error Handling**
   - More comprehensive input validation using a library like `joi` or `zod`
   - Custom error classes and better error messages
   - Request logging and monitoring

6. **Rate Limiting & Throttling**
   - Prevent API abuse with rate limiting middleware
   - Protection against DDoS attacks

7. **Database Migrations**
   - Use a migration tool like `knex.js` or `sequelize` for proper version control
   - Support schema versioning

8. **Performance**
   - Add database query logging for optimization
   - Implement caching layer (Redis)
   - Database connection pooling

### Frontend
1. **State Management**
   - Replace prop drilling with Context API or Redux for complex state
   - Better data synchronization between components

2. **Advanced UI Features**
   - Add multi-select for bulk operations
   - Export incidents to CSV/PDF
   - Advanced filtering UI with saved filter presets
   - Undo/redo functionality for edits
   - Real-time collaboration indicators

3. **Performance**
   - Virtual scrolling for large lists (React-window)
   - Code splitting and lazy loading
   - Image optimization and lazy loading

4. **Testing**
   - Unit tests with Jest
   - Integration tests with React Testing Library
   - E2E tests with Cypress or Playwright

5. **Accessibility**
   - Add ARIA labels and roles
   - Keyboard navigation support
   - Screen reader testing

6. **Internationalization**
   - Multi-language support with i18n library
   - Date and time localization

7. **Monitoring & Analytics**
   - Error tracking with Sentry
   - Analytics tracking with Google Analytics or Mixpanel
   - Performance monitoring

### General
1. **CI/CD Pipeline**
   - GitHub Actions or Jenkins for automated testing and deployment
   - Docker containerization for both backend and frontend

2. **Documentation**
   - API documentation with Swagger/OpenAPI
   - Component documentation with Storybook
   - Architecture decision records (ADRs)

3. **Security**
   - Input sanitization to prevent XSS
   - CORS configuration
   - HTTPS enforcement
   - SQL injection prevention (already using parameterized queries)

4. **Monitoring & Logging**
   - Structured logging with Winston or Pino
   - Health check endpoints
   - Performance metrics collection

## Running Both Servers

For development, run both in separate terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Then open http://localhost:3000 in your browser.

## Project Statistics

- **Backend**: ~400 lines of code (Express server with SQLite)
- **Frontend**: ~600 lines of React code + ~500 lines of CSS
- **Database**: Auto-seeded with 200 incidents
- **API Endpoints**: 5 REST endpoints with full CRUD operations
- **Build Time**: ~5 seconds for frontend, instant for backend

## Notes

- The database file (`incidents.db`) is created automatically in the backend directory
- The frontend proxies all `/api` requests to the backend via Vite's proxy configuration
- All timestamps are stored in ISO 8601 format (UTC)
- Incident IDs are UUID v4 strings
- The application supports pagination up to any limit, but defaults to 10 items per page
