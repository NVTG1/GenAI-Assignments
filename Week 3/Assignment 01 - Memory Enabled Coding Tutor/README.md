# Memory-Enabled Coding Tutor

## 1. Project Overview

Memory-Enabled Coding Tutor is an AI-powered conversational coding assistant designed to help beginner programmers understand programming concepts through interactive discussions.

Unlike a stateless chatbot, this application maintains conversation history so that the tutor can remember previous questions, explanations and follow-up discussions.

The backend uses Google's Gemini model through LangChain and manages independent conversation histories using JavaScript's `Map` data structure.

## 2. Project Objectives

- Build an AI-powered coding tutor.
- Integrate Google's Gemini model using LangChain.
- Understand the limitations of stateless AI interactions.
- Implement conversation memory using JavaScript data structures.
- Demonstrate the shared-history problem using a single Array.
- Implement isolated conversation histories using a Map.
- Support clearing individual conversation histories.
- Validate API requests and handle AI provider errors.

## 3. Technologies Used

- Node.js
- Express.js
- JavaScript (ES Modules)
- LangChain
- Google Gemini API
- Postman
- dotenv
- CORS

## 4. Project Architecture

```text
server/
├── config/
│   └── model.js
├── controllers/
│   └── tutorController.js
├── prompts/
│   └── tutorPrompt.js
├── routes/
│   └── tutorRoutes.js
├── services/
│   └── conversationMemory.js
├── .env
├── .env.example
├── .gitignore
├── index.js
├── package.json
└── README.md
```

### Component Responsibilities

**index.js**
- Initializes the Express application.
- Configures JSON parsing and CORS.
- Registers API routes.
- Starts the backend server.

**config/model.js**
- Configures the Gemini model through LangChain.

**prompts/tutorPrompt.js**
- Defines the system instructions for the coding tutor.

**controllers/tutorController.js**
- Validates incoming requests.
- Retrieves conversation history.
- Constructs LangChain messages.
- Invokes the AI model.
- Stores successful conversation turns.

**routes/tutorRoutes.js**
- Defines chat and conversation deletion endpoints.

**services/conversationMemory.js**
- Maintains separate conversation histories using a JavaScript Map.

## 5. Conversation Memory Implementation

### Stage 1: Stateless Interaction

Initially, the model received only:
- System prompt
- Current user prompt

Previous messages were not included, meaning the tutor could not reliably remember earlier discussions.

### Stage 2: Shared Array

A single JavaScript Array was introduced to store user and assistant messages.

This demonstrated a major limitation: messages from different conversations were mixed together.

For example, Chat B could receive information previously provided by Chat A.

### Stage 3: Map-Based Memory

The Array was replaced with a JavaScript Map.

Each conversation ID acts as an independent key, and its value contains that conversation's message history.

Conceptually:

```javascript
const conversations = new Map();

conversations.set("chat-A", [
    { role: "user", content: "I prefer JavaScript." },
    { role: "assistant", content: "I'll remember that." }
]);

conversations.set("chat-B", [
    { role: "user", content: "I prefer Python." },
    { role: "assistant", content: "I'll remember that." }
]);
```

This prevents accidental mixing of conversation histories.

## 6. API Documentation

Base URL:

```text
http://localhost:8003
```

### A. Health Check

**GET /**

Checks whether the backend server is running.

Example response:

```json
{
  "message": "Memory-Enabled Coding Tutor API is running."
}
```

### B. Chat with Tutor

**POST /api/tutor/chat**

Request body:

```json
{
  "conversationId": "chat-A",
  "prompt": "Explain binary search in Java."
}
```

Successful response:

```json
{
  "conversationId": "chat-A",
  "response": "..."
}
```

The backend retrieves the history belonging to the supplied conversation ID and sends it to Gemini along with the current prompt.

### C. Clear Conversation History

**DELETE /api/tutor/conversations/:id**

Example:

```text
DELETE /api/tutor/conversations/chat-A
```

Successful response:

```text
204 No Content
```

Only the specified conversation history is deleted.

## 7. Validation and Error Handling

The backend validates:
- Conversation ID must be a valid non-empty string.
- Conversation ID must contain only letters, numbers, underscores or hyphens.
- Prompt must be a non-empty string.

Expected error responses:

| Scenario | HTTP Status |
|---|---:|
| Missing or invalid conversation ID | 400 |
| Missing prompt | 400 |
| Empty prompt | 400 |
| AI provider failure | 502 |
| Empty AI response | 502 |

Messages are stored only after a successful, non-empty AI response.

## 8. Testing

The following scenarios should be tested using Postman:

| Test | Expected Behaviour |
|---|---|
| Stateless interaction | Previous messages are not included |
| Shared Array demonstration | Different conversations share history |
| Map conversation isolation | Each conversation has independent history |
| Follow-up question | Previous user and assistant messages are available |
| Delete conversation | Selected history is cleared |
| Conversation isolation after deletion | Other histories remain unaffected |
| Missing conversation ID | HTTP 400 |
| Empty prompt | HTTP 400 |
| Invalid conversation ID | HTTP 400 |
| Backend restart | In-memory histories disappear |
| AI provider failure | Failed message is not stored |

Record actual test results and attach relevant Postman and terminal screenshots.

## 9. Limitations

- Conversation histories are stored in server memory and disappear after a backend restart.
- The current implementation does not use persistent database storage.
- Conversation IDs separate histories but do not authenticate or authorize users.
- The in-memory Map does not provide automatic expiration or memory limits.
- The application currently provides a backend API rather than a complete frontend interface.

## 10. Future Improvements

- Store conversation histories in MongoDB.
- Introduce user authentication and authorization.
- Add conversation expiration and memory limits.
- Develop a React-based chat interface.
- Add automated unit and integration tests.
- Implement streaming AI responses.

## 11. Running the Project

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### Installation

Clone or navigate to the project directory and install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a template.

Configure:

```env
PORT=8003
CLIENT_ORIGIN=http://localhost:5175
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Never commit your actual `.env` file or API key.

Start the backend:

```bash
npm run dev
```

The server runs at:

```text
http://localhost:8003
```

Use Postman to test the API endpoints.

---

**Project:** Memory-Enabled Coding Tutor  
**Assignment:** Week 3 – Assignment 01  
**Implementation:** Node.js, Express, LangChain, Google Gemini and Map-Based Conversation Memory