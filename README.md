# EventFlow – Event Management & Registration Platform

EventFlow is a full-stack event management and registration platform that allows organizations to create and manage events, customize event landing pages, manage ticket categories, and collect participant registrations.

The application provides an organizer dashboard for managing events and participants, along with public-facing event pages where participants can view event information and register.

## Features

### 1. Organization Authentication
- Organization registration.
- Login using token-based authentication.
- Protected organizer APIs.

### 2. Event Management
- Create events with title, description, dates, location, and organizer details.
- View and update event information.
- Delete events.
- Publish and unpublish events.

### 3. Landing Page Builder
- Create customized landing pages for events.
- Edit headings and descriptions.
- Add About, Schedule, Speakers, Sponsors, Venue, FAQs, and Contact sections.
- Customize background color, text color, and font.
- Preview landing pages before saving.

### 4. Ticket Management
- Create multiple ticket categories.
- Set ticket prices and capacity.
- Configure registration start and end dates.
- Edit and delete ticket categories.

### 5. Participant Registration
- Dynamic registration forms.
- Support for different field types.
- Required and optional fields.
- Ticket selection during registration.
- Registration validation.
- Automatic registration capacity checks.

### 6. Participant Management
- View event participants.
- Search participants by name or email.
- View registration details.
- Export participant information as CSV.

### 7. Public Event Pages
- Public event information pages.
- Display customized landing page content.
- Register Now button linked to the registration form.
- Published-event visibility through the public event details API.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | DRF Token Authentication |
| Database | SQLite |
| API Integration | Fetch API |
| Version Control | Git and GitHub |

## Project Structure

```text
event-platform/
├── backend/
│   ├── config/
│   ├── organizations/
│   ├── events/
│   ├── registrations/
│   ├── manage.py
│   └── db.sqlite3
├── frontend/
│   ├── index.html
│   ├── dashboard.html
│   ├── events.html
│   ├── create-event.html
│   ├── event-details.html
│   ├── landing-page-builder.html
│   ├── public-event.html
│   ├── tickets.html
│   ├── register.html
│   ├── registrations.html
│   ├── style.css
│   └── JavaScript files
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.10 or above
- pip
- Web browser
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sri0295/event-platform.git
cd event-platform
```

### 2. Set Up the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\\Scripts\\activate
```

Install dependencies:

```bash
pip install django djangorestframework django-cors-headers Pillow
```

Apply database migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

Create an administrator account if needed:

```bash
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 3. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd event-platform/frontend
py -m http.server 5501
```

Open: `http://127.0.0.1:5501/`

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET, POST | `/api/events/` | List and create events |
| GET, PATCH, DELETE | `/api/events/{id}/` | Manage an event |
| POST | `/api/events/landing-pages/` | Create a landing page |
| GET, PATCH | `/api/events/landing-pages/{id}/` | Retrieve and update a landing page |
| GET | `/api/events/landing-pages/event/{event_id}/` | Retrieve landing page by event |
| GET, POST | `/api/events/tickets/` | List and create tickets |
| GET, PATCH, DELETE | `/api/events/tickets/{id}/` | Manage tickets |
| GET | `/api/events/public/events/{id}/` | Retrieve public event details |
| GET | `/api/registrations/public/events/{event_id}/registration/` | Retrieve public registration form |
| POST | `/api/registrations/public/forms/{form_id}/register/` | Register a participant |
| GET | `/api/registrations/events/{event_id}/participants/` | List event participants |
| GET | `/api/registrations/events/{event_id}/participants/export/` | Export participants as CSV |

Authenticated API requests use:

```text
Authorization: Token YOUR_AUTH_TOKEN
```

## Database Design

The application uses SQLite.

Main models include:

- **Organization:** Stores organization information and authentication-related details.
- **Event:** Stores event details and publishing status.
- **EventLandingPage:** Stores customized landing page content and appearance settings.
- **Ticket:** Stores ticket categories, pricing, capacity, and registration dates.
- **RegistrationForm:** Stores registration forms associated with events.
- **FormField:** Stores dynamic registration form fields.
- **ParticipantRegistration:** Stores participant registration details and responses.

### Main Relationships

- One organization can create multiple events.
- Each event can have one landing page.
- Each event can have multiple ticket categories.
- Each event can have a registration form.
- Each registration form can contain multiple fields.
- Each registration form can have multiple participant registrations.

## Testing Checklist

Before submission, test these workflows:

1. Register an organization and log in.
2. Create an event.
3. Create and customize its landing page.
4. Preview and save the landing page.
5. Create ticket categories.
6. Open the public event page.
7. Register a participant.
8. View participant information in the organizer dashboard.
9. Export participant data as CSV.
10. Publish and unpublish an event.

## Test Credentials

Add test credentials created specifically for evaluation:

- Organizer email: `tech@example.com`
- Organizer password: `Tech@123456`

Do not include personal or production account credentials.

## Current Limitations and Future Improvements

Possible future enhancements include:

- Email confirmation for participant registrations.
- More landing page templates and drag-and-drop section management.
- Landing page image and banner uploads.
- Advanced analytics and reporting.
- Registration closing controls.
- Improved role-based access control.
- Production deployment and environment-based configuration.
- Automated backend and frontend tests.

## Security Considerations

- Token-based authentication is used for protected API endpoints.
- Organizer event-management APIs restrict access to the authenticated organization's events.
- Registration endpoints validate submitted information.
- Ticket registration checks include capacity and registration dates.

## Developer

**Project:** EventFlow – Event Management & Registration Platform  
**Purpose:** Full-stack development hiring assignment  
**Backend:** Python and Django REST Framework  
**Frontend:** HTML, CSS and JavaScript  
**Database:** SQLite

---

*This project was developed as a practical demonstration of full-stack web development, REST API integration, database relationships, authentication, and event registration workflows.*
