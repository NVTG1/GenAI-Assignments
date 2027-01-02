# AI Engineering — Weekly Assignments

A collection of **12 hands-on projects** completed as part of my AI Engineering learning journey. This repository documents my practical work across Generative AI, Large Language Models (LLMs), AI agents, full-stack development, conversation memory, and persistent AI applications.

The assignments are organised week-wise, with each project maintained in its own directory containing implementation code, configuration files, documentation, and supporting screenshots.

## Weekly Overview

| Week | Focus Areas | Assignments |
|---|---|---:|
| [Week 1](./Week%201/) | Gemini SDK, LangChain, prompt engineering, Tavily, custom tools and AI agents | 6 |
| [Week 2](./Week%202/) | Full-stack AI applications, personalised study planning, interview preparation and AI-assisted project evaluation | 3 |
| [Week 3](./Week%203/) | Stateless LLMs, conversation IDs, in-memory conversation history, multi-conversation interfaces and persistent MongoDB memory | 3 |
| **Total** | **12 practical assignments** | **12** |

---

## Week 1 — Generative AI and AI Agents

**6 Assignments**

Focus: Building AI-powered backend applications, integrating LLMs, designing prompts, implementing custom tools and developing AI agents.

| # | Assignment | Concepts |
|---|---|---|
| 01 | [AI Customer Support Assistant](./Week%201/Assignment%201/ai-customer-support-assistant/) | Gemini SDK, Express, policy-grounded prompting and input validation |
| 02 | [AI Interview Feedback System](./Week%201/Assignment%202/ai-interview-feedback-system/) | LangChain, LLM evaluation, structured feedback and prompt-injection resistance |
| 03 | [AI Career Research Assistant](./Week%201/Assignment%203/ai-career-research-assistant/) | LangChain agents, Tavily search and evidence-grounded research |
| 04 | [AI University Helpdesk Agent](./Week%201/Assignment%204/ai-university-helpdesk-agent/) | Custom LangChain tools, Zod schemas and knowledge lookup |
| 05 | [AI Smart Expense Assistant](./Week%201/Assignment%205/ai-smart-expense-assistant/) | Multiple custom tools, deterministic calculations and budget analysis |
| 06 | [AI Shopping Advisor and Market Comparison Agent](./Week%201/Assignment%206/ai-shopping-advisor-and-market-comparison-agent/) | Product search, filtering, stock checks and external market research |

### Technologies

Node.js, Express.js, JavaScript, Google Gemini, LangChain, Zod, Tavily and dotenv.

---

## Week 2 — Full-Stack AI Applications

**3 Assignments**

Focus: Connecting frontend and backend applications with AI services and databases to build practical, interactive AI-powered systems.

| # | Assignment | Concepts |
|---|---|---|
| 01 | [Personalized AI Study Plan Generator](./Week%202/Assignment%2001%20-%20Personalized%20AI%20Study%20Plan%20Generator/) | Personalised planning, dynamic prompts, deadline-aware scheduling, React and MongoDB |
| 02 | [AI Interview Preparation Workspace](./Week%202/Assignment%2002%20-%20AI%20Interview%20Preparation%20Workspace/) | Interview profiles, AI question generation, answer evaluation and review persistence |
| 03 | [AI Project Submission Review Dashboard](./Week%202/Assignment%2003%20-%20AI%20Project%20Submission%20Review%20Dashboard/) | Evaluation rubrics, AI-assisted feedback, approval workflows and MongoDB |

### Technologies

React, Vite, JavaScript, Node.js, Express.js, MongoDB, Mongoose, LangChain and Google Gemini.

---

## Week 3 — Conversation Memory and Persistent AI Applications

**3 Assignments**

Focus: Understanding stateless LLM interactions, implementing conversation memory, managing independent chat sessions and persisting conversation history.

| # | Assignment | Concepts |
|---|---|---|
| 01 | [Memory-Enabled Coding Tutor](./Week%203/Assignment%2001%20-%20Memory%20Enabled%20Coding%20Tutor/) | Stateless LLMs, conversation IDs, in-memory history using JavaScript Map and contextual responses |
| 02 | [Multi-Conversation AI Chat UI](./Week%203/Assignment%2002%20-%20Multi-Conversation%20AI%20Chat%20UI/) | React chat interface, UUIDs, conversation isolation, switching and deletion |
| 03 | [Persistent AI Conversation History](./Week%203/Assignment%2003%20-%20Persistent%20AI%20Conversation%20History/) | MongoDB persistence, Mongoose models, message retrieval, database-backed memory and frontend restoration |

### Technologies

React, Vite, Node.js, Express.js, JavaScript, LangChain, Google Gemini, MongoDB, Mongoose and Lucide React.

---

## Repository Structure

```text
GenAI-Assignments/
│
├── README.md
│
├── Week 1/
│   ├── Assignment 1/
│   │   └── ai-customer-support-assistant/
│   ├── Assignment 2/
│   │   └── ai-interview-feedback-system/
│   ├── Assignment 3/
│   │   └── ai-career-research-assistant/
│   ├── Assignment 4/
│   │   └── ai-university-helpdesk-agent/
│   ├── Assignment 5/
│   │   └── ai-smart-expense-assistant/
│   └── Assignment 6/
│       └── ai-shopping-advisor-and-market-comparison-agent/
│
├── Week 2/
│   ├── Assignment 01 - Personalized AI Study Plan Generator/
│   ├── Assignment 02 - AI Interview Preparation Workspace/
│   └── Assignment 03 - AI Project Submission Review Dashboard/
│
└── Week 3/
    ├── Assignment 01 - Memory Enabled Coding Tutor/
    ├── Assignment 02 - Multi-Conversation AI Chat UI/
    └── Assignment 03 - Persistent AI Conversation History/
```

Each assignment directory contains its own implementation files and README documentation. Full-stack projects may have separate `client` and `server` directories.

## Technology Stack

The repository uses different technologies depending on the requirements of each assignment.

| Category | Technologies |
|---|---|
| Programming Language | JavaScript |
| Runtime | Node.js |
| Backend | Express.js |
| Frontend | React, Vite, CSS |
| AI Models | Google Gemini |
| AI Framework | LangChain |
| AI Agents and Tools | LangChain Agents, Custom Tools |
| Validation | Zod |
| Web Search | Tavily |
| Database | MongoDB, Mongoose |
| API Testing | Postman, curl |
| Version Control | Git, GitHub |

## Running the Projects

Each assignment is an independent project and may have its own dependencies, environment variables, and startup commands.

The general setup process is:

### 1. Navigate to the assignment directory

```bash
cd "Week 1/Assignment 1/ai-customer-support-assistant"
```

Change the path to the project you want to run.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local `.env` file using the project's `.env.example` file, where available.

Depending on the assignment, configuration may require:

- Google Gemini API key.
- Tavily API key.
- MongoDB connection URI.
- Backend port and frontend origin.

Never commit actual API keys or other secrets.

### 4. Start the application

Use the scripts available in that assignment's `package.json`.

For example:

```bash
npm start
```

or:

```bash
npm run dev
```

For full-stack applications, start the backend and frontend in separate terminals when required.

Refer to the individual assignment README for exact setup and execution instructions.

## Testing and Verification

Testing is performed according to the requirements of each project.

The repository includes different forms of verification, such as:

- API request and response testing.
- Input validation and error-handling checks.
- Automated backend tests.
- Frontend linting and production builds.
- AI response and tool-execution testing.
- Database storage and retrieval verification.
- Conversation isolation and persistence testing.
- Screenshots documenting application behaviour and test results.

Screenshots are maintained inside the relevant assignment's `Screenshots/` directory.

## Security and Development Practices

- API keys and sensitive configuration are kept in local `.env` files.
- Environment templates use placeholders rather than real credentials.
- Dependencies are managed through project-specific `package.json` and lock files.
- Generated dependencies and build artefacts are excluded from version control where appropriate.
- Input validation and error handling are implemented according to project requirements.
- User-provided content is treated as untrusted input when interacting with AI models and tools.

## Learning Outcomes

Through these assignments, I have gained practical experience in:

- Integrating Large Language Models into backend applications.
- Working with Google Gemini through its SDK and LangChain.
- Designing prompts for specific application requirements.
- Building AI agents and custom tools.
- Using structured schemas for tool input validation.
- Integrating external search into AI workflows.
- Developing full-stack applications using React and Express.
- Connecting applications to MongoDB using Mongoose.
- Implementing in-memory and persistent conversation memory.
- Managing independent conversations and contextual message histories.
- Testing APIs, debugging applications and validating database operations.
- Organising projects and maintaining documentation using Git and GitHub.

---

**AI Engineering — Weekly Assignments**

*Learning through implementation, experimentation, testing and continuous improvement.*