# 🚀 SprintFlow

SprintFlow is a modern, responsive project management and issue-tracking dashboard designed for remote software development teams. Built with a focus on premium aesthetics and smooth user experience, it serves as a comprehensive tool to manage tasks, track bugs, and visualize team velocity.

## ✨ Features

- **📊 Comprehensive Dashboard:** Real-time overview of total tasks, open bugs, and weekly progress with dynamic area charts.
- **📋 Task Management:** Create, edit, and organize tasks with priority levels, statuses, assignees, and due dates.
- **🐛 Bug Tracker:** Dedicated issue tracking with severity badges (High/Medium/Low) and resolution statuses.
- **🗂️ Kanban Board:** Visual drag-and-drop style sprint board for intuitive task progression across columns.
- **📈 Advanced Analytics:** Interactive Recharts-powered data visualization including Monthly Velocity, Task Status breakdowns, and Bug Distribution.
- **🌓 Dark/Light Mode:** Seamless, system-aware theme toggling powered by CSS variables.
- **👥 Team Overview:** View team members, their roles, assigned tasks, and completion rates.

## 🛠️ Tech Stack

- **Frontend Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Vanilla CSS (Custom Design System with CSS Variables)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Date Formatting:** date-fns

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Harshchandankhede/Sprintflow-.git
   ```
2. Navigate to the project directory:
   ```bash
   cd sprintflow
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and visit `http://localhost:5173` (or the port provided in your terminal).

## 🔮 Phase 2 Roadmap (Future Enhancements)

- **Backend Integration:** Replace local mock data with a Node.js/Express backend and MongoDB/PostgreSQL database.
- **Authentication:** Implement JWT-based secure user login via Firebase Auth or Auth0.
- **Real-time Collaboration:** Add WebSockets (Socket.io) to instantly sync board changes across multiple connected users.
- **Native Drag & Drop:** Upgrade the Kanban board with `@hello-pangea/dnd` for smooth, native drag interactions.

## 📄 License

This project is open-source and available under the MIT License.
