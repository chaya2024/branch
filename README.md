# Rightly MVP - Rights Claim System

A comprehensive Hebrew RTL web application designed to help users navigate bureaucratic processes and claim their rights through a guided three-phase workflow.

## 🎯 Overview

Rightly is an MVP application that simplifies the complex process of claiming government benefits and navigating bureaucratic procedures in Israel. The app guides users through three distinct phases: information intake, action planning, and document packaging.

## ✨ Features

### Phase 1: Intake (קליטת מידע)
- **Chat-like wizard interface** in Hebrew with RTL support
-  Structured questions loaded dynamically from the backend API:
  - Age (גיל)
  - Health fund affiliation (קופת חולים)
  - Functional limitations (מגבלות תפקודיות)
  - Additional notes (הערות נוספות)
- Real-time conversation flow with user responses
- Summary display before proceeding to next phase

### Phase 2: Actions (פעולות נדרשות)
- **Split-screen layout** with visual task management
- **Task dependency graph** showing progression (available → blocked → done)
- **Interactive task cards** featuring:
  - Hebrew instructions and checklists
  - Contact information for relevant organizations
  - File upload functionality
  - Action buttons: "סיימתי" (I'm done) and "צריך עזרה?" (Need help?)
- **AI Help Modal** with contextual Hebrew responses

### Phase 3: Package (חבילת מסמכים)
- **Document summary** showing required forms and attachments
- **Target organizations** with contact details and submission requirements
- **Export functionality**:
  - "צור צ'ק-ליסט להדפסה" (Create print checklist)
  - Download complete package

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **TailwindCSS** for styling with RTL support
- **shadcn/ui** component library
- **Lucide React** for icons

### Backend
- **Django 5.0** with Python
- **Django REST Framework** for API endpoints
- **SQLite** database (development)
- **CORS headers** for frontend integration

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- pip (Python package manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rightly-mvp
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

3. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py createsuperuser  # Optional: for admin access
   ```

### Running the Application

1. **Start the Django backend** (Terminal 1)
   ```bash
   cd backend
   python manage.py runserver 8000
   ```

2. **Start the React frontend** (Terminal 2)
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000/api/
   - Django Admin: http://localhost:8000/admin/

## 📁 Project Structure

```
rightly-mvp/
├── frontend/                      # React frontend
│   ├── src/                      # React source code
│   │   ├── components/           # React components
│   │   │   ├── ui/              # shadcn/ui components
│   │   │   ├── IntakePhase.tsx  # Phase 1: Chat wizard
│   │   │   ├── ActionsPhase.tsx # Phase 2: Task management
│   │   │   ├── PackagePhase.tsx # Phase 3: Document summary
│   │   │   ├── Navigation.tsx   # App navigation
│   │   │   ├── TaskGraph.tsx    # Visual task dependencies
│   │   │   ├── TaskCard.tsx     # Individual task interface
│   │   │   └── HelpModal.tsx    # AI help system
│   │   ├── hooks/               # Custom React hooks
│   │   ├── lib/                 # Utility functions
│   │   ├── App.tsx              # Main app component
│   │   ├── main.tsx            # React entry point
│   │   └── index.css           # Global styles with RTL support
│   ├── package.json            # Node.js dependencies
│   ├── tailwind.config.js      # TailwindCSS configuration
│   ├── vite.config.ts         # Vite configuration
│   ├── tsconfig.json          # TypeScript configuration
│   ├── eslint.config.js       # ESLint configuration
│   ├── components.json        # shadcn/ui configuration
│   └── index.html             # HTML entry point
├── backend/                     # Django backend
│   ├── rightly_backend/        # Django project settings
│   ├── api/                    # API application
│   │   ├── scripts/           # Custom management scripts
│   │   │   └── populate_db.py # Script to populate database
│   │   ├── views.py           # API endpoints
│   │   ├── models.py          # Database models
│   │   ├── urls.py            # API routing
│   │   └── admin.py           # Admin interface
│   └── requirements.txt       # Python dependencies
├── tasks.csv                  # Task list for ClickUp import
├── TODO.md                    # Development task list
└── README.md                  # This file
```

## 🌐 API Endpoints

The backend provides the following endpoints:
- `GET /api/intake/` - Load structured questions from the database (stored as JSON in the `NewIntakeConfiguration` table)
- `POST /api/intake/` - Save user responses to the intake form
- `GET/POST /api/actions/` - Manage tasks and actions
- `GET/POST /api/packages/` - Generate document packages
- `POST /api/ai/help/` - AI help responses

All endpoints return stubbed responses suitable for UI development and testing.

## 🎨 Design Features

### RTL (Right-to-Left) Support
- Full Hebrew text direction support
- Mirrored layouts for RTL reading patterns
- Proper spacing and alignment for Hebrew text
- RTL-optimized form inputs and navigation

### Accessibility
- High contrast color schemes
- Keyboard navigation support
- Screen reader friendly markup
- Responsive design for all device sizes

### User Experience
- Smooth transitions between phases
- Interactive task dependency visualization
- Real-time form validation
- Contextual help system

## 🔧 Development

### Available Scripts

**Frontend:**
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

**Backend:**
```bash
cd backend
python manage.py runserver     # Start Django server
python manage.py migrate       # Apply database migrations
python manage.py test          # Run tests
python manage.py collectstatic # Collect static files
python api/scripts/populate_db.py  # Populate database with intake configuration
```

### Environment Configuration

The application uses environment variables for configuration:
- Frontend runs on port 5173 (Vite default)
- Backend runs on port 8000 (Django default)
- CORS is configured for local development

## 📝 Future Enhancements

- **Real AI Integration**: Replace stubbed help responses with actual AI
- **Database Integration**: Implement persistent data storage
- **User Authentication**: Add user accounts and session management
- **Document Generation**: Real PDF generation for forms and checklists
- **Multi-language Support**: Extend beyond Hebrew to Arabic and English
- **Mobile App**: React Native version for mobile devices
- **Integration APIs**: Connect with government systems and health funds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: support@rightly.co.il
- Documentation: [Project Wiki](link-to-wiki)

---

**Built with ❤️ for the Israeli community to simplify bureaucratic processes and ensure everyone gets the rights they deserve.**