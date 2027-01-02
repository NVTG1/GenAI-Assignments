# Assignment 03 — Persistent AI Conversation History

## Overview

Persistent AI Conversation History is a full-stack AI chat application that allows users to create multiple conversations and retain their chat history using MongoDB.

Unlike an in-memory chat application, conversations and messages are stored in a database. Users can return to previous conversations, switch between different chats, and continue their discussions even after refreshing the browser or restarting the backend server.

## Features

- Create and manage multiple conversations.
- Generate unique conversation IDs.
- Send messages to an AI tutor powered by Google Gemini.
- Store user and assistant messages in MongoDB.
- Retrieve previously saved conversations.
- Load the message history of an individual conversation.
- Maintain separate histories for different conversations.
- Delete conversations and their associated messages.
- Restore conversation history after a browser refresh.
- Handle invalid requests and database connection failures.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- LangChain
- Google Gemini API
- Mongoose

### Database
- MongoDB

## Project Structure

```text
Assignment 03 - Persistent AI Conversation History/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── model.js
│   ├── controllers/
│   │   └── tutorController.js
│   ├── models/
│   │   ├── Conversation.js
│   │   └── Message.js
│   ├── prompts/
│   │   └── tutorPrompt.js
│   ├── routes/
│   │   └── tutorRoutes.js
│   ├── services/
│   │   └── conversationMemory.js
│   ├── tests/
│   │   └── conversationMemory.test.js
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── Screenshots/
└── README.md
```

## Database Design

The application uses two MongoDB collections.

### 1. Conversations

Stores conversation metadata:

- `_id`: Unique conversation identifier.
- `title`: Conversation title.
- `createdAt`: Conversation creation timestamp.
- `updatedAt`: Last activity timestamp.

### 2. Messages

Stores individual messages:

- `conversationId`: ID of the associated conversation.
- `role`: Either `user` or `assistant`.
- `content`: Message text.
- `createdAt`: Message creation timestamp.
- `updatedAt`: Message update timestamp.

Messages are retrieved in chronological order.

## API Endpoints

Base URL: `http://localhost:8005/api/tutor`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/chat` | Send a message and receive an AI response |
| GET | `/conversations` | Retrieve all conversations |
| GET | `/conversations/:id/messages` | Retrieve messages for a conversation |
| DELETE | `/conversations/:id` | Delete a conversation and its messages |

### Send a Message

**POST** `/chat`

Request body:

```json
{
  "conversationId": "conversation-123",
  "prompt": "Explain JavaScript variables."
}
```

### Retrieve Conversations

**GET** `/conversations`

Returns the saved conversations, ordered by their latest activity.

### Retrieve Conversation Messages

**GET** `/conversations/:id/messages`

Returns the messages belonging to the requested conversation.

### Delete a Conversation

**DELETE** `/conversations/:id`

Deletes the conversation and its associated messages.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Google Gemini API key

### 1. Configure the Backend

Open a terminal in the `server` directory:

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following variables:

```env
PORT=8005
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model
MONGODB_URI=mongodb://127.0.0.1:27017/assignment03_conversation_history
```

Do not commit the `.env` file or expose your API key.

### 2. Start MongoDB

On Ubuntu:

```bash
sudo systemctl start mongod
```

### 3. Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

`http://localhost:8005`

### 4. Configure and Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser.

## Testing

### Backend Automated Tests

From the `server` directory:

```bash
npm test
```

The automated tests cover:

1. New conversations having empty history.
2. Messages being stored and retrieved in the correct order.
3. Isolation between different conversations.
4. Correct retrieval of conversation messages.
5. Conversation list ordering by latest activity.
6. Handling of non-existent conversations.

### Frontend Quality Checks

From the `client` directory:

```bash
npm run lint
npm run build
```

## Verification

The following checks were performed during development:

- Successfully created conversations and stored AI responses.
- Retrieved saved conversations and their messages through API requests.
- Verified separate histories for different conversation IDs.
- Verified chronological message retrieval.
- Verified conversation ordering by latest activity.
- Tested invalid requests and non-existent conversations.
- Tested database-unavailable error handling.
- Verified persistence after restarting the backend.
- Verified conversation restoration after refreshing the frontend.
- Backend automated tests: 6 passed, 0 failed.
- Frontend lint: 0 warnings and 0 errors.
- Production build completed successfully.

## Screenshots

Screenshots demonstrating API testing, conversation persistence, frontend functionality, error handling, and automated tests are stored in the `Screenshots/` directory.

## Limitations

- The application does not currently implement user authentication or conversation ownership.
- Conversation history is not automatically limited or archived.
- Deleting a conversation and its messages involves separate database operations rather than a transaction.

## Conclusion

This project demonstrates how an AI chat application can move beyond temporary in-memory conversation state by using MongoDB for persistent storage.

It combines a React frontend, an Express backend, LangChain, Google Gemini, and MongoDB to provide a multi-conversation AI tutoring experience with persistent message history.