<div align="center">
  <img src="https://raw.githubusercontent.com/username/TaskFlow/main/docs/taskflow_banner.png" alt="TaskFlow Banner" width="100%" />

  # TaskFlow
  
  **A full-stack Kanban board application built with ASP.NET Core 8 and React.**

  [![.NET](https://img.shields.io/badge/.NET-5C2D91?style=for-the-badge&logo=.net&logoColor=white)](https://dotnet.microsoft.com/)
  [![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-5C2D91?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/apps/aspnet)
  [![Entity Framework](https://img.shields.io/badge/Entity_Framework-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://docs.microsoft.com/ef/)
  [![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
</div>

<br />

## 📋 Overview

TaskFlow is a modern, responsive Kanban board application designed for efficient task management. Users can create multiple boards, organize tasks into customizable columns, and seamlessly drag-and-drop tasks between states.

This project was built as a portfolio piece to demonstrate end-to-end full-stack development skills, featuring a robust REST API backend and a dynamic, reactive frontend.

## ✨ Features

- **Secure Authentication**: JWT-based authentication with BCrypt password hashing.
- **Kanban Boards**: Create and manage multiple projects/boards.
- **Interactive UI**: Smooth drag-and-drop interface for moving tasks between columns (powered by `@hello-pangea/dnd`).
- **Modern Aesthetic**: Dark theme with glassmorphism elements, CSS animations, and micro-interactions.
- **RESTful API**: Clean REST API architecture with DTOs and structured endpoints.
- **Entity Framework Core**: Relational database modeling with SQLite (easily swappable to PostgreSQL/SQL Server).
- **Interactive API Docs**: Integrated Swagger/OpenAPI documentation for exploring and testing endpoints.

## 🏗️ Architecture

The application follows a traditional client-server architecture:

- **Backend (`TaskFlow.Api`)**: An ASP.NET Core Web API acting as the resource server. It uses Entity Framework Core for data access and implements token-based authentication.
- **Frontend (`taskflow-client`)**: A Single Page Application (SPA) built with React and Vite. It consumes the REST API and manages application state locally.

### Database Schema

- `User`: (Id, Username, Email, PasswordHash, CreatedAt)
- `Board`: (Id, Title, Description, UserId, CreatedAt)
- `Column`: (Id, Title, Position, BoardId)
- `TaskCard`: (Id, Title, Description, Priority, Position, DueDate, ColumnId)

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js](https://nodejs.org/) (v18 or higher)

### Setup & Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/TaskFlow.git
   cd TaskFlow
   ```

2. **Start the Backend API**
   ```bash
   cd TaskFlow.Api
   dotnet build
   dotnet run --urls "http://localhost:5000"
   ```
   *The SQLite database will be created automatically on the first run.*
   *Access Swagger UI at: `http://localhost:5000/swagger`*

3. **Start the Frontend Client** (in a new terminal)
   ```bash
   cd taskflow-client
   npm install
   npm run dev
   ```
   *Access the application at: `http://localhost:5173`*

## 📸 Screenshots

*(Replace with actual URLs once hosted)*

| Login Page | Dashboard |
|:---:|:---:|
| <img src="docs/login.png" width="400"> | <img src="docs/dashboard.png" width="400"> |

| Kanban Board View |
|:---:|
| <img src="docs/board.png" width="800"> |

## 🛠️ Built With

- **Backend**: C#, ASP.NET Core 8 Web API, Entity Framework Core, SQLIte, BCrypt.Net, Swashbuckle (Swagger)
- **Frontend**: React 19, Vite, React Router, Axios, @hello-pangea/dnd, Vanilla CSS

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
