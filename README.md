# Campus Life — Local Events Hub

A full-stack mobile application that connects university students with on-campus events. Students can browse, RSVP, comment on, and save events in real time.

---

## Theme Rationale

**Campus Life** centres around the idea that student engagement begins with awareness. University events — lectures, club meetups, study sessions — are often scattered across email lists and bulletin boards. Campus Life consolidates them into a single, beautiful mobile experience, themed with an indigo primary colour that conveys trust, focus, and academic energy. The dark mode adapts to both late-night study sessions and daytime browsing, prioritising readability in every environment.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React Native (Expo CLI) |
| State Management | Redux Toolkit |
| HTTP Client | Axios |
| Real-time | WebSockets (`ws` + native WebSocket API) |
| Backend | Node.js + Express |
| Authentication | JWT (JSON Web Tokens) |
| Database | MySQL 8 (MySQL Workbench) |

---

## Project Structure

```
CampusLife/
├── client/                        # Expo React Native app
│   ├── App.js
│   ├── app.json
│   ├── babel.config.js
│   ├── package.json
│   └── src/
│       ├── api/
│       │   └── axiosInstance.js
│       ├── components/
│       │   └── EventCard.js
│       ├── navigation/
│       │   └── AppNavigator.js
│       ├── screens/
│       │   ├── LoginScreen.js
│       │   ├── RegisterScreen.js
│       │   ├── HomeScreen.js
│       │   ├── EventDetailScreen.js
│       │   ├── CommentsScreen.js
│       │   ├── ProfileScreen.js
│       │   ├── SavedEventsScreen.js
│       │   └── SettingsScreen.js
│       ├── services/
│       │   └── websocket.js
│       ├── store/
│       │   ├── index.js
│       │   ├── authSlice.js
│       │   ├── eventsSlice.js
│       │   ├── commentsSlice.js
│       │   ├── savedSlice.js
│       │   └── uiSlice.js
│       └── theme/
│           ├── index.js
│           └── ThemeContext.js
│
└── server/                        # Node.js + Express API
    ├── index.js
    ├── package.json
    ├── .env
    ├── db/
    │   ├── schema.sql
    │   └── connection.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   └── errorHandler.js
    └── routes/
        ├── auth.js
        ├── events.js
        └── users.js
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8 (MySQL Workbench)
- Expo CLI (`npm install -g expo-cli`)

### 1. Clone the repository

```bash
git clone <repo-url>
cd CampusLife
```

### 2. Database Setup (MySQL Workbench)

1. Open **MySQL Workbench** and connect using:
   - Host: `localhost` | Port: `3306`
   - Username: `root` | Password: `novissql`
2. Open `server/db/schema.sql` via **File → Open SQL Script**
3. Click the **lightning bolt** (Execute All) to run the script
4. Verify in the **Schemas** panel that `student-campus-life` appears with 6 tables:
   `users`, `events`, `rsvps`, `comments`, `saved_events`, `notifications`

### 3. Install server dependencies

```bash
cd server
npm install
```

### 4. Install client dependencies

```bash
cd ../client
npm install
```

### 5. Run the app

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android) or press `a` for Android emulator / `i` for iOS simulator.

---

## API Endpoint Documentation

All protected routes require the header: `Authorization: Bearer <JWT>`

### Auth — `/api/auth`

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ name, email, password, university_year }` | Register a new student |
| POST | `/api/auth/login` | `{ email, password }` | Login and receive JWT |

### Events — `/api/events` *(protected)*

| Method | Endpoint | Query/Body | Description |
|--------|----------|-----------|-------------|
| GET | `/api/events` | `?category=Lecture\|Club\|Exam Prep` | List all events |
| GET | `/api/events/saved` | — | Get current user's saved events |
| GET | `/api/events/:id` | — | Get event + attendee count + RSVP status |
| POST | `/api/events/:id/rsvp` | — | Toggle RSVP (add or remove) |
| POST | `/api/events/:id/save` | — | Toggle saved status |
| GET | `/api/events/:id/comments` | — | Get all comments for event |
| POST | `/api/events/:id/comments` | `{ text }` | Post a new comment |

### Users — `/api/users` *(protected)*

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/users/profile` | — | Get current user profile + stats |
| PUT | `/api/users/profile` | `{ name, university_year }` | Update profile |
| GET | `/api/users/notifications` | — | Get notifications |
| PUT | `/api/users/notifications/:id/read` | — | Mark notification as read |

### WebSocket — `ws://localhost:3001`

| Message (client → server) | Payload | Description |
|---|---|---|
| join | `{ type: "join", eventId }` | Subscribe to event room |

| Message (server → client) | Payload | Description |
|---|---|---|
| new_comment | `{ type: "new_comment", comment }` | Real-time new comment |
| attendee_update | `{ type: "attendee_update", eventId, count }` | Updated RSVP count |

---

## Install Commands

### Client (run inside `/client`)

```bash
npm install \
  expo \
  expo-status-bar \
  react react-native \
  react-native-safe-area-context \
  react-native-screens \
  @react-navigation/native \
  @react-navigation/native-stack \
  @react-navigation/bottom-tabs \
  @reduxjs/toolkit \
  react-redux \
  axios \
  @expo/vector-icons \
  @react-native-async-storage/async-storage
```

### Server (run inside `/server`)

```bash
npm install \
  express \
  cors \
  dotenv \
  mysql2 \
  ws \
  bcrypt \
  jsonwebtoken
```

---

## Run Commands

```bash
# Backend (from /server)
npm run dev

# Frontend (from /client)
npx expo start
```

---

## Team Roles

| Name | Role | Responsibilities |
|------|------|-----------------|
| TBD  | Frontend Developer | React Native screens, Redux, navigation |
| TBD  | Backend Developer | Express API, MySQL, WebSockets |
| TBD  | UI/UX Designer | Theme system, component design |
| TBD  | DevOps / QA | Deployment, testing, database |

---

## References (APA 7th Edition)

Meta Platforms, Inc. (2024). *React Native: Build mobile apps using React* (Version 0.74). https://reactnative.dev

Abramov, D., & Redux contributors. (2024). *Redux Toolkit: The official, opinionated, batteries-included toolset for efficient Redux development* (Version 2.2). https://redux-toolkit.js.org

Axios contributors. (2024). *Axios: Promise based HTTP client for the browser and Node.js* (Version 1.7). https://axios-http.com

Kaazing Corporation, & ws contributors. (2024). *ws: A Node.js WebSocket library* (Version 8.17). https://github.com/websockets/ws

Provos, N., & Mazieres, D. (1999). A future-adaptable password scheme. *USENIX Annual Technical Conference*. bcrypt implementation: https://github.com/kelektiv/node.bcrypt.js

JSON Web Tokens contributors. (2024). *jsonwebtoken: JSON Web Token implementation for Node.js* (Version 9.0). https://github.com/auth0/node-jsonwebtoken

Sidoruk, A., & mysql2 contributors. (2024). *mysql2: Fast MySQL driver for Node.js* (Version 3.9). https://github.com/sidorares/node-mysql2

Expo Team. (2024). *Expo: An open-source platform for making universal native apps with React* (SDK 51). https://expo.dev
