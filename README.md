# 🚀 SprintPilot-AI
### AI-Powered Project Management Assistant

SprintPilot-AI is an AI-powered project management application designed to simplify project planning, task management, sprint execution, requirement analysis, and team collaboration.

It combines a modern Angular frontend with a Python FastAPI backend and PostgreSQL database, with Generative AI capabilities to automate repetitive project management activities and provide intelligent assistance.

---

## ✨ Key Features

### 1. AI-Powered Project Planning
- Generate structured project plans using project requirements.
- Convert requirements into actionable development tasks.
- Organize project activities and track progress.

### 2. Intelligent Task Management
- Create, update, and manage project tasks.
- Assign tasks and track their status.
- Organize work based on priorities and deadlines.

### 3. Sprint Planning and Management
- Create and manage sprints.
- Organize tasks into sprint boards.
- Track sprint progress and completion.

### 4. AI Assistant
- Interact with an AI assistant for project-related queries.
- Get assistance with project planning and task management.
- Generate useful project insights.

### 5. Document-Based RAG
- Upload project-related documents.
- Extract and process document content.
- Ask questions based on uploaded documents.
- Retrieve relevant information to generate contextual responses.

### 6. Meeting Intelligence
- Manage project meetings.
- Generate AI-powered meeting summaries.
- Extract important discussion points and action items.

### 7. Reports and Analytics
- View project performance and progress.
- Generate project reports.
- Export reports in PDF, Excel, and PowerPoint formats.

### 8. User Management
- User authentication and authorization.
- Profile and account settings.
- Dashboard with project statistics and activities.


## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| AI / GenAI | Large Language Models, RAG |
| Authentication | JWT |
| API Communication | REST APIs |
| Document Processing | Python document processing libraries |
| Version Control | Git, GitHub |


## 🏗️ System Architecture

              Angular Frontend
                     |
                     | REST API
                     |
              FastAPI Backend
                     |
          +----------+----------+
          |          |          |
       Services   AI / RAG   Authentication
          |          |          |
          |       LLM +       JWT
          |      Retrieval
          |          |
          +----------+----------+
                     |
                PostgreSQL

## 📂 Project Structure

SprintPilot-AI/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── database.py
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── pages/
│   │       ├── services/
│   │       └── shared/
│   │
│   └── package.json
│
└── .gitignore


## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Python 3.10+
- Node.js and npm
- Angular CLI
- PostgreSQL
- Git

### 1. Clone the Repository

git clone https://github.com/sonamsirohi/SprintPilot-AI.git
cd SprintPilot-AI

### 2. Backend Setup

Navigate to the backend directory:
cd backend

Create and activate a virtual environment:
python -m venv venv

Windows PowerShell:
.\venv\Scripts\Activate.ps1

Install dependencies:
pip install -r requirements.txt

Configure your environment variables and PostgreSQL database connection according to your backend configuration.

Start the FastAPI server:
uvicorn app.main:app --reload

Backend API:
http://127.0.0.1:8000

API documentation:
http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Angular development server:

```bash
ng serve
```

Open the application:

```text
http://localhost:4200
```

---

## 🔐 Environment Configuration

Configure the required environment variables for your local setup.

Typical configuration may include:

```env
DATABASE_URL=your_postgresql_connection_string
SECRET_KEY=your_secret_key
AI_API_KEY=your_ai_provider_api_key
```

Use the actual variable names expected by your backend. Never commit real API keys, database passwords, or secret credentials to GitHub.

---

## 👩‍💻 Author

**Sonam Sirohi**

- GitHub: https://github.com/sonamsirohi

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star!

**Built with ❤️ using Angular, Python, FastAPI, PostgreSQL, and Generative AI.**
