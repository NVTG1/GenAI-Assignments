# StudyPilot — Personalized AI Study Plan Generator

An AI-powered study planning feature that generates personalized, day-wise study plans based on a student's learning goals, topics, proficiency level, available study hours, and deadline.

The application uses **React, Node.js, Express, MongoDB, LangChain, and Google Gemini**. Students can generate a study plan preview, edit the generated content, regenerate it, and confirm it to save it to their account.

---

## 1. Project Overview

Students often struggle to divide a large learning goal into manageable daily tasks. StudyPilot addresses this problem by generating a structured study plan based on the student's actual learning constraints.

The student provides a learning goal containing:

- Subject
- Topics to cover
- Current proficiency level
- Deadline
- Available study hours per day

The backend retrieves the goal from MongoDB, calculates the available study duration, and sends the relevant information to the AI model.

The generated plan is returned as a preview. It is **not saved automatically**. The student can edit or regenerate the plan before confirming it.

## 2. Features

- **Personalized AI planning:** Generates study plans using the student's learning goal and constraints.
- **Deadline-aware scheduling:** Calculates the available calendar days, including both the current date and deadline.
- **Time allocation:** Calculates the total available study hours.
- **Day-wise study plan:** Generates daily learning objectives, practice activities, and revision tasks.
- **Preview before saving:** Allows students to inspect the generated plan without creating a database record.
- **Regeneration:** Allows students to request another version of the plan.
- **Editable AI output:** Students can modify the generated plan before confirmation.
- **Confirmation and persistence:** Saves the confirmed plan to MongoDB.
- **Stale preview protection:** Rejects confirmation if the original study goal has changed since preview generation.
- **Input validation:** Handles invalid IDs, missing goals, invalid deadlines, and empty or excessively long plans.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Frontend tooling | Vite |
| Backend | Node.js |
| API framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| AI integration | LangChain |
| Language model | Google Gemini |
| API communication | HTTP / REST |
| Development language | JavaScript |

## 4. Project Structure

```text
StudyPilot/
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   └── Plans.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── styles.css
│   ├── package.json
│   └── ...
│
├── server/
│   ├── controllers/
│   │   └── plans.js
│   ├── prompts/
│   │   └── GoalPrompt.js
│   ├── services/
│   │   ├── llm.service.js
│   │   └── planner.service.js
│   ├── routes/
│   │   └── plans.js
│   ├── models/
│   │   ├── StudyGoal.js
│   │   └── StudyPlan.js
│   ├── .env.example
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: The structure above highlights the main files involved in the study-plan feature. Other existing application files and folders are retained.*

## 5. Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Atlas account or a MongoDB connection
- Google Gemini API key

## 6. Installation and Setup

### Step 1: Clone or open the project

Open a terminal in the project root directory.

### Step 2: Install backend dependencies

```bash
cd server
npm ci
```

### Step 3: Configure environment variables

Create a `.env` file inside the `server` directory.

Use the following variables:

```env
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
PORT=8001
```

Replace the placeholder values with your own credentials.

**Important:** Never commit the `.env` file or expose API keys in source code or screenshots.

### Step 4: Start the backend

From the `server` directory, run:

```bash
npm run dev
```

If the project does not have a development script, use:

```bash
npm start
```

The backend should be available at:

```text
http://localhost:8001
```

### Step 5: Install frontend dependencies

Open a second terminal:

```bash
cd "path/to/StudyPilot/client"
npm ci
```

Replace the path with your actual project location.

### Step 6: Start the frontend

```bash
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

```text
http://localhost:5173
```

Keep both the frontend and backend terminals running while using the application.

## 7. How the AI Study Planner Works

The feature follows a preview-and-confirm workflow.

1. The frontend retrieves the student's existing study goals.
2. The student selects a goal and requests an AI-generated plan.
3. The backend validates the goal ID and retrieves the goal from MongoDB.
4. The backend calculates the number of available calendar days and total study hours.
5. The planner service constructs a prompt using the goal's subject, topics, proficiency, deadline, and available time.
6. LangChain sends the prompt to the Google Gemini model.
7. The generated study plan is returned to the frontend as a preview.
8. The student can edit, regenerate, or discard the preview.
9. When the student confirms the plan, the backend validates the goal version and saves the confirmed plan to MongoDB.

**Important:** Generating or regenerating a preview does not save a study plan. Only confirmation creates the saved AI-generated plan.

## 8. API Documentation

Base URL:

```text
http://localhost:8001/api
```

### A. Generate a study plan preview

**Endpoint**

```http
POST /api/plans/preview
```

**Request body**

```json
{
  "goalId": "EXISTING_STUDY_GOAL_ID"
}
```

**Successful response — HTTP 200**

```json
{
  "goalId": "EXISTING_STUDY_GOAL_ID",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-15T06:32:38.312Z",
  "generatedPlan": "Day 1: ...\nDay 2: ..."
}
```

The example represents a goal with five inclusive calendar days and 1.5 available study hours per day.

The backend retrieves the goal from MongoDB rather than trusting deadline or study-hour values supplied by the frontend.

**Possible errors**

| Status | Meaning |
|---|---|
| 400 | Invalid goal ID or invalid deadline |
| 404 | Study goal does not exist |
| 502 | AI model failure or empty generated output |
| 500 | Unexpected server/database error |

### B. Confirm and save a study plan

**Endpoint**

```http
POST /api/plans/confirm
```

**Request body**

```json
{
  "goalId": "EXISTING_STUDY_GOAL_ID",
  "goalVersion": "2026-12-15T06:32:38.312Z",
  "generatedPlan": "Day 1: ...\nDay 2: ..."
}
```

The `generatedPlan` field contains the final student-approved text, including any edits made in the frontend.

**Successful response — HTTP 201**

Returns the newly created study-plan document.

The saved plan includes:

- The associated goal ID
- The AI-generated plan content
- The plan source (`ai`)
- The saved plan's database ID

**Possible errors**

| Status | Meaning |
|---|---|
| 400 | Invalid ID, missing fields, blank plan, or plan exceeding 50,000 characters |
| 404 | Study goal does not exist |
| 409 | Preview is outdated because the original goal changed |
| 500 | Database or unexpected server error |

### C. Existing study-plan endpoints

The existing plan-management functionality is retained.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/plans` | Retrieve study plans |
| GET | `/api/plans/:id` | Retrieve a particular plan |
| POST | `/api/plans` | Create a manual study plan |
| PATCH | `/api/plans/:id` | Update a study plan |
| DELETE | `/api/plans/:id` | Delete a study plan |

The existing `/api/plans/generate` endpoint is also retained for compatibility.

## 9. Validation and Business Rules

The backend enforces the following rules:

### Deadline validation

- The deadline cannot be in the past.
- The maximum planning window is 30 calendar days.
- The current date and deadline are both included when calculating available days.
- A deadline equal to today results in one available day.

For example:

```text
Current date: December 15
Deadline:     December 19

Available days = 5
```

### Study-hour calculation

Total available hours are calculated using:

```text
Available Hours = Available Days × Hours Per Day
```

For example:

```text
Available Days = 5
Hours Per Day  = 1.5

Available Hours = 7.5
```

### Generated-plan validation

- Empty or whitespace-only plans are rejected.
- Plans exceeding 50,000 characters are rejected.
- AI output is checked before being returned.
- The generated plan remains editable before confirmation.

### Stale preview validation

The backend includes the study goal's `updatedAt` timestamp in the preview response.

When the student confirms the plan, the backend compares the submitted goal version with the latest version in MongoDB.

If the goal has changed, the backend returns HTTP 409 and requires the student to generate a fresh preview.

This prevents a student from confirming a plan generated using outdated goal information.

## 10. Testing

The following scenarios were tested during development:

| Test case | Expected result | Result |
|---|---|---|
| Generate preview for a valid goal | HTTP 200 | Passed |
| Regenerate preview | HTTP 200 | Passed |
| Preview without saving | No new database record | Passed |
| Confirm a valid plan | HTTP 201 | Passed |
| Retrieve the saved plan | HTTP 200 | Passed |
| Invalid MongoDB goal ID | HTTP 400 | Passed |
| Non-existent goal ID | HTTP 404 | Passed |
| Blank generated plan | HTTP 400 | Passed |
| Confirm an outdated preview | HTTP 409 | Passed |
| Preserve existing saved plans | No unintended duplicate | Passed |
| Frontend production build | Build completes successfully | Passed |

Additional boundary tests:

| Test case | Expected result | Result |
|---|---|---|
| Deadline equal to today | HTTP 200, 1 available day | Passed |
| Deadline in the past | HTTP 400 | Passed |
| Deadline more than 30 days away | HTTP 400 | Passed |
| Generated plan exceeding 50,000 characters | HTTP 400 | Passed |
| Empty AI model response | HTTP 502 | Not independently tested |

## 11. Responsibilities: AI vs Backend

The application separates AI-generated content from deterministic business logic.

| Responsibility | Handled by |
|---|---|
| Understanding the learning goal | Gemini |
| Generating day-wise study activities | Gemini |
| Suggesting practice and revision | Gemini |
| Calculating inclusive calendar days | JavaScript backend |
| Calculating available study hours | JavaScript backend |
| Checking deadline restrictions | JavaScript backend |
| Retrieving the actual study goal | MongoDB / Mongoose |
| Validating the goal version | JavaScript backend |
| Saving the confirmed plan | MongoDB / Mongoose |
| Editing the preview | React frontend |

The AI model generates the educational content. The backend remains responsible for enforcing the application's time constraints, validation rules, and persistence behavior.

## 12. Security and Data Handling

- API keys and database credentials are stored in environment variables.
- Secrets must not be committed to Git.
- The backend retrieves study-goal information directly from MongoDB.
- Client-provided study-hour and deadline values are not trusted for planning calculations.
- The backend validates submitted content before saving it.
- Only confirmed plans are persisted through the new preview-and-confirm workflow.

## 13. Known Limitations

- AI-generated study plans may require student review and adjustment.
- The generated plan is editable text, not an independently verified academic timetable.
- The quality of the generated plan depends on the input goal and model response.
- The feature depends on an active MongoDB connection and a working Gemini API key.

## 14. Future Improvements

- Add structured daily tasks instead of plain-text plans.
- Track daily study progress.
- Allow students to mark topics as completed.
- Automatically adjust future study plans based on progress.
- Add plan export to PDF.
- Introduce automated unit and integration testing.

---

## 15. Assignment Summary

The Personalized AI Study Plan Generator extends StudyPilot with an AI-powered planning workflow.

It uses LangChain and Google Gemini to generate personalized study plans while keeping deadline calculations, validation, stale-preview detection, and database persistence under backend control.

The preview-and-confirm approach ensures that students can review and edit AI-generated content before saving it as their study plan.