# System Architecture & Implementation Plan: ControlVerse

ControlVerse is a distraction-free, learning-first video platform built on the core philosophy: **"Search. Learn. Leave."**

The platform restricts user content strictly to explicitly searched learning topics. The rule guiding the system is:
$$\text{USER SEARCH HISTORY} \longrightarrow \text{USER LEARNING INTERESTS} \longrightarrow \text{ALLOWED CONTENT} \longrightarrow \text{PERSONALIZED FEED}$$

---

## 1. Overall System Architecture

```mermaid
graph TD
    Client[React + Vite Frontend] <-->|REST API + JWT Auth| Server[Node.js + Express.js Monolithic API]
    Server <-->|SQL Queries| DB[(MySQL Database)]
    Server <-->|HTTPS API Calls| YT[YouTube Data API v3]
    Client <-->|iframe Embed API| YTEmbed[YouTube Player IFrame]
```

### Architecture Highlights
- **Monolithic 3-Tier Architecture**: Node.js/Express REST backend + React/Vite SPA frontend + MySQL relational database.
- **Zero-Cost & Local-First**: Runs entirely on `localhost` (`http://localhost:5173` for frontend, `http://localhost:5000` for backend API, standard local MySQL server).
- **Video Playback**: Embedded standard YouTube `iframe` player (`https://www.youtube.com/embed/{id}`) — zero raw media storage or video streaming overhead on backend.
- **Abstracted Content Engine**: Designed with a unified `VideoSource` abstraction so content can seamlessly originate from YouTube Data API v3 or native ControlVerse uploaded videos in future phases.

---

## 2. Frontend Architecture (React + Vite + Tailwind CSS)

### Component Hierarchy & Layout Structure
- **State Management**: React Context API + Custom Hooks (`useAuth`, `useFocusControls`, `useInterests`, `useFeed`).
- **Styling System**: Tailwind CSS for responsive, modern dark-mode aesthetic with accessible contrast and dynamic focus toggles.
- **Component Breakdown**:
  - `Layout`: Top Navbar (Search Bar, Interests Pill Carousel, User Menu), Sidebar (Topic Filter, Focus Controls drawer), Main Viewport.
  - `Feed`: Topic Section list, Video Grid, Empty Interest onboarding state.
  - `VideoPlayer`: Custom Embed Wrapper handling YouTube IFrame API + overlaying active Focus Controls.
  - `FocusControlsModal/Sidebar`: Toggle panel allowing immediate user preference updates.
  - `AuthModal/Pages`: Register & Login forms.

---

## 3. Backend Architecture (Node.js + Express.js)

### Design & Layering Pattern
Controller-Service-Repository (DAO) pattern to maintain strict separation of concerns and clear modularity:
1. **Routes Layer** (`/src/routes`): Defines HTTP endpoints and maps them to controllers.
2. **Middleware Layer** (`/src/middleware`): Authentication verification (`authMiddleware`), input validation, error handling, rate limiting.
3. **Controllers Layer** (`/src/controllers`): Handles request parsing, response formatting, HTTP status codes.
4. **Services Layer** (`/src/services`): Implements business logic (Interest Management, YouTube API integration & quota caching, Feed aggregation).
5. **Data Access Layer / Models** (`/src/models`): Executes parameterised SQL queries against MySQL pool.

---

## 4. Database Architecture (MySQL)

### Relational Schema Design
Third Normal Form (3NF) relational schema managed via raw SQL migration scripts or lightweight query builder (`mysql2/promise` pool):

```mermaid
erDiagram
    USERS ||--o| USER_FOCUS_SETTINGS : has
    USERS ||--o{ LEARNING_INTERESTS : owns
    USERS ||--o{ SEARCH_HISTORIES : logs
    TOPICS ||--o{ LEARNING_INTERESTS : categorizes
    TOPICS ||--o{ VIDEOS_CACHE : contains

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        datetime created_at
        datetime updated_at
    }

    USER_FOCUS_SETTINGS {
        int id PK
        int user_id FK
        boolean hide_shorts
        boolean hide_recommended_videos
        boolean hide_home_feed
        boolean hide_comments
        boolean disable_autoplay
        boolean hide_endscreen
        boolean hide_trending
        boolean hide_related
        datetime updated_at
    }

    TOPICS {
        int id PK
        string topic_name UK "Normalized lowercase"
        string display_name "Original search query casing"
        datetime created_at
    }

    LEARNING_INTERESTS {
        int id PK
        int user_id FK
        int topic_id FK
        datetime added_at
    }

    SEARCH_HISTORIES {
        int id PK
        int user_id FK
        string raw_query
        datetime searched_at
    }

    VIDEOS_CACHE {
        int id PK
        string source "youtube | controlverse"
        string source_id "YouTube videoId or UUID"
        int topic_id FK
        string title
        text description
        string thumbnail_url
        string channel_title
        string duration
        datetime published_at
        datetime cached_at
    }
```

---

## 5. API Architecture & REST Endpoint Plan

All endpoints follow standard REST conventions, returning JSON responses formatted as `{ success: true, data: ... }` or `{ success: false, error: { message: ... } }`.

### 1. Authentication Endpoints (`/api/auth`)
- `POST /api/auth/register`: Create user account & initialize default focus settings.
- `POST /api/auth/login`: Authenticate email/password, return JWT token and user profile.
- `GET /api/auth/me`: Get current authenticated user profile and settings.

### 2. Search & Topic Endpoints (`/api/search`, `/api/topics`)
- `GET /api/search?q={query}`: 
  1. Record search query in user search history.
  2. Normalize query to topic name.
  3. Automatically add topic to user's `LEARNING_INTERESTS` if not existing.
  4. Fetch YouTube/ControlVerse educational videos for query.
  5. Cache metadata in `VIDEOS_CACHE`.
  6. Return video search results and updated user interest list.

### 3. User Interests Endpoints (`/api/interests`)
- `GET /api/interests`: Fetch user's active learning topics (with timestamps and video counts).
- `DELETE /api/interests/:id`: Soft-remove or delete a topic from user's active learning interests.

### 4. Learning Feed Endpoints (`/api/feed`)
- `GET /api/feed`: Return personalized learning feed containing ONLY content mapped to user's saved `LEARNING_INTERESTS`. Optional query param `?topicId={id}` to filter feed by a specific user topic.

### 5. Focus Control Settings Endpoints (`/api/settings/focus`)
- `GET /api/settings/focus`: Fetch active user focus preferences.
- `PUT /api/settings/focus`: Update one or more focus toggle flags.

---

## 6. Detailed Logic & Workflows

### Authentication Flow
1. User submits register/login form.
2. Backend validates inputs, hashes passwords with `bcrypt` (10 rounds).
3. On successful validation, backend issues a signed JWT token containing `{ userId, email }`.
4. Client stores JWT token in `localStorage` or `httpOnly` secure cookie.
5. React Auth Context injects token in Axios/Fetch `Authorization: Bearer <token>` header for protected endpoints.

### Search & Interest-Management Logic
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as React Frontend
    participant BE as Express Backend
    participant DB as MySQL DB
    participant YT as YouTube API v3

    User->>FE: Enters search query (e.g., "Python")
    FE->>BE: GET /api/search?q=Python (Auth Token)
    BE->>DB: Log raw search query in SEARCH_HISTORIES
    BE->>DB: Find or create Topic ("python", "Python")
    BE->>DB: Check if user already has topic in LEARNING_INTERESTS
    alt Topic NOT in user interests
        BE->>DB: INSERT INTO LEARNING_INTERESTS (user_id, topic_id, added_at)
    end
    BE->>DB: Check VIDEOS_CACHE for fresh "python" results
    alt Cache miss or expired (>24 hrs)
        BE->>YT: Call GET /search?q=Python&type=video&videoEmbeddable=true
        BE->>DB: Store results in VIDEOS_CACHE
    end
    BE-->>FE: Return search results + updated interests list
    FE-->>User: Render distractor-free search results & updated topic carousel
```

### Personalized Feed Logic
1. Request arrives at `GET /api/feed`.
2. Backend queries database for `LEARNING_INTERESTS` where `user_id = current_user_id`.
3. **If user interests list is empty**:
   - Return `{ status: "empty", message: "Your feed is clean! Search your first topic to unlock learning content." }`.
   - **Crucial Rule Verification**: No fallback content, no "popular videos", no trending topics.
4. **If user interests list is non-empty** (e.g. `["dance", "python"]`):
   - Query `VIDEOS_CACHE` for videos where `topic_id IN (user_topic_ids)`.
   - Group videos by topic sections or blend chronologically.
   - Return feed payload strictly scoped to allowed topic IDs.

### Focus Control Architecture
1. Database stores boolean toggles per user in `USER_FOCUS_SETTINGS`.
2. Upon app load/login, frontend fetches user's focus settings into `FocusControlContext`.
3. UI components consult context before rendering UI elements:
   - `hideShorts`: Filters out video results with duration < 60 seconds or containing `#shorts` in title.
   - `hideRecommendedVideos` & `hideRelated`: Hides YouTube sidebar recommendations and end-screens.
   - `hideComments`: Hides comment section under player.
   - `disableAutoplay`: Appends `autoplay=0` and prevents auto-advancing to next video.
   - `hideHomeFeed`: Replaces default home feed view with a focused search landing page.

---

## 7. Recommended Folder Structure

```
ControlVerse/
├── client/                     # React + Vite Frontend (already partially created)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable UI elements
│   │   │   ├── common/         # Buttons, Inputs, Cards, Modals, Navbar, Sidebar
│   │   │   ├── feed/           # VideoCard, TopicSection, EmptyFeedState
│   │   │   ├── player/         # YouTubePlayer, PlayerControls, NotesPanel
│   │   │   └── focus/          # FocusControlModal, FocusSettingsForm
│   │   ├── context/            # AuthContext, FocusControlContext, InterestsContext
│   │   ├── hooks/              # useAuth, useSearch, useFeed, useFocus
│   │   ├── services/           # API service modules (Axios instances & helper methods)
│   │   ├── pages/              # Home, SearchResults, TopicFeed, VideoWatch, Profile, Login, Register
│   │   ├── utils/              # Formatter helpers, YouTube URL utils, Constants
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── server/                     # Node.js + Express Backend
    ├── src/
    │   ├── config/             # DB connection pool, environment config
    │   ├── controllers/        # Auth, Search, Feed, Interest, Settings controllers
    │   ├── middleware/         # Auth verification, error handling, rate limiting
    │   ├── models/             # MySQL query models (User, Interest, Video, Settings)
    │   ├── routes/             # API routes definition
    │   ├── services/           # YouTube Data API service, Feed builder service
    │   ├── utils/              # JWT helper, Password hashing, Logger
    │   └── app.js              # Express app setup & server entry
    ├── migrations/             # MySQL SQL schema creation and seed scripts
    ├── .env.example
    └── package.json
```

---

## 8. Extensibility Design for Future Learning Features

The system architecture is explicitly designed to support future features without major refactoring:

| Future Feature | Data Model / Architecture Extension |
| :--- | :--- |
| **Timestamped Notes** | `NOTES` table linked to `(user_id, video_id, timestamp_seconds, content)` |
| **Bookmarks** | `BOOKMARKS` table linked to `(user_id, video_id, created_at)` |
| **AI Video Summaries** | `SUMMARIES` table linked to `(video_id, summary_text)` populated via background LLM service |
| **Flashcards / Q&A** | `FLASHCARDS` table linked to `(user_id, video_id, question, answer)` |
| **Learning Streaks** | `USER_STREAKS` table updated upon daily watch/search activity |
| **Focus Timer** | Frontend pomodoro widget maintaining state in local browser storage + sync to `STUDY_SESSIONS` table |
| **Roadmaps / Playlists**| `PLAYLISTS` and `PLAYLIST_ITEMS` tables supporting custom user learning paths |

---

## 9. Development Phases & Implementation Sequence

### Phase 1: Environment Setup & Core Database Schema
1. Restructure repository into `client/` and `server/` standard directories.
2. Setup Express server with CORS, dotenv, and MySQL connection pool (`mysql2`).
3. Execute SQL migration scripts to create standard database tables (`users`, `user_focus_settings`, `topics`, `learning_interests`, `search_histories`, `videos_cache`).

### Phase 2: Authentication & Focus Control Preferences Backend
1. Implement registration & login REST endpoints with bcrypt hashing and JWT token issuance.
2. Implement user focus settings endpoints (`GET/PUT /api/settings/focus`).
3. Add authentication middleware (`authMiddleware.js`).

### Phase 3: YouTube Data API Integration & Search Flow
1. Integrate official YouTube Data API v3 service in backend using API Key.
2. Build search logic (`GET /api/search`) to parse query, update `LEARNING_INTERESTS`, cache YouTube video metadata in MySQL, and return filtered results.

### Phase 4: Personalized Feed Engine & Interest Management Backend
1. Implement interest management endpoints (`GET/DELETE /api/interests`).
2. Build personalized feed engine (`GET /api/feed`) strictly pulling videos matching user's stored learning topics.

### Phase 5: Frontend UI Development & Integration
1. Build Auth Context, Focus Control Context, and state management.
2. Develop core UI layouts: Navbar, Sidebar with Focus Control Toggles, Topic Interest Pills Carousel.
3. Build Search Results view & Distractor-Free Video Player View (YouTube `iframe` embed with configurable overlay/suppression rules).
4. Build Personalized Learning Feed View with clean empty-state onboarding.

### Phase 6: End-to-End Verification & Polish
1. Test complete user lifecycle: Register $\rightarrow$ Search first topic $\rightarrow$ Verify feed restriction $\rightarrow$ Toggle focus settings $\rightarrow$ Search second topic $\rightarrow$ Verify feed evolution.
2. Polish dark-mode aesthetic, loading states, and error handling.

---

## 10. User Review Required & Open Questions

> [!IMPORTANT]
> **Key Architecture Decisions for Approval:**
> 1. **Project Directory Restructuring**: Currently, `f:\ControlVerse\ControlVerse` contains the Vite frontend. We propose organizing the workspace into clean root subdirectories: `client/` for React Vite and `server/` for Express Node.js.
> 2. **YouTube API Quota Management**: The free tier of YouTube Data API v3 grants 10,000 units/day (a search call costs 100 units). Our database caching layer (`VIDEOS_CACHE`) ensures search results for popular topics are stored locally for 24 hours, keeping API usage well within free daily quota limits for development and demo purposes.
> 3. **Topic Normalization**: Search queries will be normalized (e.g. trimming whitespace, converting to lowercase for topic identity, while preserving original casing for UI display) to prevent duplicate topics like "Python", "python ", and "PYTHON".

---

## Verification Plan

### Automated Verification
- **Backend API Tests**: Verify auth endpoints, search topic insertion, interest fetching, and focus settings updates using script/curl API calls.
- **Database Consistency Checks**: Verify foreign key constraints and standard cascade deletes.

### Manual Verification
- **Distraction-Free Feed Rule Verification**: Verify that a user with topics "Dance" and "Python" ONLY sees content related to those two topics in their home feed, and NEVER sees unrelated viral/trending content.
- **Focus Control Verification**: Verify each toggle (hide comments, hide shorts, hide recommendations) actively alters the player/feed UI layout as expected.
