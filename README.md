# TaskPad — A Student Productivity Planner

A responsive, browser-based student productivity planner built with **HTML5**, **CSS3**, and **JavaScript (ES6+)** for the Web Development course (`2026FSWD100`) at **Bennett University**, Greater Noida.

TaskPad brings coursework management, priority tracking, deadline monitoring, weekly study session scheduling, and progress analytics into a single client-side workspace with persistent browser storage.

---

## Key Features

- **Task Management & Validation:** Create, edit, complete, and delete tasks with input validation (blocks empty titles, names shorter than 3 characters, and duplicate task names).
- **Categories & Priorities:** Organize work across **Study**, **Assignment**, **Exam**, **Personal**, and **Other** categories with **High**, **Medium**, or **Low** priority badges.
- **Deadlines & Overdue Alerts:** Set optional due dates with automatic highlighting for overdue tasks and a 7-day **Upcoming Deadlines** tracker.
- **Weekly Study Agenda & Clash Detection:** Schedule optional study sessions (date, start time, and duration in minutes) onto a **Monday–Sunday weekly planner** with automatic overlap/clash detection.
- **Productivity Dashboard & Analytics:** Live summary cards tracking total tasks, completion percentage, due-soon items, schedule clashes, overdue counts, weekly completions, and category breakdowns.
- **Search, Filter & Sort:** Instant keyword search, status filters (**All**, **Active**, **Completed**), category filters, and sorting by newest, oldest, priority, or due date.
- **Persistent Storage & Dark Mode:** Saves tasks (`taskpad-tasks`) and theme preferences (`taskpad-dark`) locally in browser `localStorage`, with a shared light/dark theme toggle across pages.
- **Responsive Design:** Adapts cleanly across desktop and mobile screen widths (`<= 560px`).

---

## Project Structure

```text
TaskPad/
├── files/
│   ├── index.html          # Main dashboard, weekly study planner, and task workspace
│   ├── about.html          # Project overview, team contributions, usage guide, and tech stack
│   ├── README.txt          # Plain-text quickstart and feature summary
│   ├── css/
│   │   └── style.css       # Layout, Flexbox styling, CSS variables, light/dark themes, and media queries
│   └── js/
│       ├── script.js       # Task CRUD, validation, search/filter/sort, analytics, and localStorage
│       └── theme.js        # Shared light/dark mode controller across pages
└── TaskPad_Mini_Project_Report.pdf   # Full project documentation and test report
