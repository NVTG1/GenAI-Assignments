# Multi-Conversation AI Chat UI

A full-stack AI chat application that allows users to create, manage, and switch between multiple independent conversations with an AI assistant. Each conversation maintains its own message history, allowing users to continue previous discussions without mixing context.

The application uses React for the frontend, Node.js and Express for the backend, and Google's Gemini model through LangChain for AI-generated responses.

## Features

- **Multiple Conversations:** Create and manage multiple independent chat sessions.
- **Conversation Switching:** Switch between conversations while preserving their individual message histories.
- **Conversation Isolation:** Each conversation has a unique UUID, ensuring that messages and memory remain separate.
- **AI-Powered Responses:** Generate responses using Google's Gemini model.
- **Context-Aware Conversations:** The backend maintains conversation history to provide contextual responses.
- **Delete Conversations:** Delete individual conversations.
- **Error Handling:** Display errors when the backend or AI service is unavailable.
- **Responsive Interface:** Chat interface with a sidebar for conversation management.

## Technology Stack

### Frontend
- React 19
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- LangChain
- Google Gemini API
- CORS
- dotenv

### Testing
- Node.js built-in test runner (`node:test`)

## Project Structure

```text
Assignment 02 - Multi-Conversation AI Chat UI/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── config/
│   │   └── model.js
│   ├── controllers/
│   │   └── tutorController.js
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
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### 1. Clone or open the project

Navigate to the project directory:

```bash
cd "Assignment 02 - Multi-Conversation AI Chat UI"
```

### 2. Configure the backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Open `.env` and add your Gemini API key:

```env
PORT=8004
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Replace `your_gemini_api_key` with your actual API key.

**Important:** Never commit your actual `.env` file or expose your API key.

### 3. Start the backend

From the server directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:8004
```

### 4. Configure the frontend

Open a second terminal:

```bash
cd "Assignment 02 - Multi-Conversation AI Chat UI/client"
npm install
```

### 5. Start the frontend

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## API Endpoints

The backend exposes the following endpoints under `/api/tutor`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tutor/chat` | Send a message and receive an AI response |
| DELETE | `/api/tutor/conversations/:id` | Delete a conversation and its stored history |

### Chat API

**Endpoint:**

```http
POST /api/tutor/chat
```

**Request body:**

```json
{
  "conversationId": "unique-conversation-uuid",
  "prompt": "Explain the concept of REST APIs."
}
```

The conversation ID identifies the conversation whose history should be used.

### Delete Conversation API

**Endpoint:**

```http
DELETE /api/tutor/conversations/:id
```

Deletes the specified conversation and its associated in-memory history.

## Conversation Memory

Each conversation is identified by a unique UUID generated on the frontend.

The backend maintains separate message histories for different conversation IDs.

For example:

- Conversation A stores its own messages and context.
- Conversation B stores a separate message history.
- Switching between conversations does not mix their histories.
- Deleting one conversation does not affect another.

**Note:** Conversation memory is maintained in server memory. Conversation history is not persisted across backend restarts.

## Testing

### Backend Unit Tests

Navigate to the server directory:

```bash
cd server
npm test
```

The tests verify:

1. New conversations start with empty histories.
2. Messages are stored in the correct order.
3. Different conversations maintain separate histories.
4. Deleting one conversation does not affect another.
5. Deleting a nonexistent conversation returns false.

### Frontend Production Build

Navigate to the client directory:

```bash
cd client
npm run build
```

This generates the optimized production build inside the `dist/` directory.

## Test Results

The following checks were completed during development:

| Test | Result |
|---|---|
| Backend unit tests | 5/5 passed |
| Independent conversation histories | Passed |
| Conversation switching | Passed |
| Unique conversation UUID verification | Passed |
| Backend error handling | Passed |
| Frontend production build | Successful |

## Future Improvements

- Persistent conversation storage using MongoDB.
- User authentication and personalized chat histories.
- Conversation renaming and search.
- Streaming AI responses.
- Exporting conversation transcripts.

## Author

**Namami Verma**

Multi-Conversation AI Chat UI — Full-Stack Generative AI Application.