# SafeNet - Cyberbullying Detection Platform

A comprehensive full-stack web application for detecting cyberbullying, toxic language, and psychological risks in user-generated text. Built with React, Node.js, Express, PostgreSQL, and HuggingFace Inference API.

## 🎯 Project Overview

SafeNet is a university-level cybersecurity and software engineering project that provides:

- **Toxicity Detection**: Analyze text messages for toxic content using HuggingFace Inference API (unitary/toxic-bert model) with keyword-based fallback
- **Risk Assessment**: Categorize content into Low, Medium, or High risk levels
- **User Management**: JWT-based authentication with role-based access control (User/Admin)
- **Reporting System**: Anonymous reporting mechanism for concerning content
- **Admin Dashboard**: Comprehensive admin panel for reviewing reports and managing content
- **Educational Resources**: Information about cyberbullying, psychological impacts, and online safety

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js** - RESTful API server
- **PostgreSQL** - Relational database
- **Prisma ORM** - Database management and migrations
- **JWT** - Authentication and authorization
- **HuggingFace Inference API** - AI-powered toxicity detection using unitary/toxic-bert model
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Chart.js** - Data visualization (ready for implementation)
- **Axios** - HTTP client
- **React Router** - Client-side routing

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v12 or higher)
- **HuggingFace API Key** (free tier available)

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd cyber
```

### 2. Backend Setup

#### Install Dependencies

```bash
npm install
```

#### Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/safenet?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# HuggingFace Inference API
HUGGINGFACE_API_KEY=your-huggingface-api-key-here
```

**Getting a HuggingFace API Key:**
1. Visit [HuggingFace](https://huggingface.co/)
2. Create a free account or sign in
3. Go to your [Access Tokens](https://huggingface.co/settings/tokens) page
4. Create a new token with "Read" permissions
5. Copy the token to your `.env` file as `HUGGINGFACE_API_KEY`

**Note:** The free tier includes generous API limits. The model (`unitary/toxic-bert`) may take a few seconds to load on first request.

#### Set Up Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio to view database
npm run prisma:studio
```

#### Start Backend Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

#### Navigate to Frontend Directory

```bash
cd frontend
```

#### Install Dependencies

```bash
npm install
```

#### Start Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### 4. Create Admin User

To create an admin user, you can use Prisma Studio or create a script:

```bash
# Using Prisma Studio
npm run prisma:studio
# Navigate to Users table and manually create a user, then update role to ADMIN
```

Or create a seed script (optional):

```javascript
// scripts/createAdmin.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createAdmin() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      email: 'admin@safenet.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN'
    }
  });
  console.log('Admin user created!');
}

createAdmin();
```

## 📁 Project Structure

```
cyber/
├── backend/
│   ├── config/
│   │   └── database.js          # Prisma client configuration
│   ├── controllers/
│   │   ├── adminController.js   # Admin operations
│   │   ├── authController.js    # Authentication logic
│   │   ├── messageController.js # Message analysis
│   │   ├── reportController.js  # Report management
│   │   └── statsController.js   # Statistics and analytics
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── admin.js             # Admin routes
│   │   ├── auth.js              # Auth routes
│   │   ├── messages.js          # Message routes
│   │   ├── reports.js           # Report routes
│   │   └── stats.js             # Statistics routes
│   └── services/
│       └── toxicityService.js   # Perspective API & keyword scoring
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx       # Navigation component
│   │   │   ├── PrivateRoute.tsx # Protected route wrapper
│   │   │   └── RiskBadge.tsx    # Risk level indicator
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx  # Authentication context
│   │   ├── pages/
│   │   │   ├── AdminPanel.tsx   # Admin dashboard
│   │   │   ├── Analysis.tsx     # Text analysis page
│   │   │   ├── Dashboard.tsx    # User dashboard
│   │   │   ├── Education.tsx    # Educational resources
│   │   │   ├── Login.tsx        # Login page
│   │   │   └── Register.tsx     # Registration page
│   │   ├── services/
│   │   │   └── api.ts           # API client configuration
│   │   ├── types/
│   │   │   └── index.ts         # TypeScript type definitions
│   │   ├── App.tsx              # Main app component
│   │   ├── main.tsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── prisma/
│   └── schema.prisma            # Database schema
├── server.js                    # Express server entry point
├── package.json                 # Backend dependencies
├── .env.example                 # Environment variables template
├── .gitignore
└── README.md
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile (protected)

### Messages
- `POST /api/messages/analyze` - Analyze text for toxicity (protected)
- `GET /api/messages/my-messages` - Get user's message history (protected)
- `GET /api/messages/:id` - Get specific message (protected)

### Reports
- `POST /api/reports` - Create a report (protected)
- `GET /api/reports/my-reports` - Get user's reports (protected)

### Admin
- `GET /api/admin/reports` - Get all reports (admin only)
- `PATCH /api/admin/reports/:id/review` - Mark report as reviewed (admin only)
- `GET /api/admin/messages` - Get all messages (admin only)

### Statistics
- `GET /api/stats/dashboard` - Get dashboard statistics (protected)
- `GET /api/stats/time-series` - Get time series data (protected)

## 🎨 Features

### User Features
- ✅ User registration and login
- ✅ Text analysis with toxicity scoring
- ✅ Risk level categorization (Low/Medium/High)
- ✅ Visual feedback with color-coded indicators
- ✅ Message history
- ✅ Anonymous reporting
- ✅ Educational resources

### Admin Features
- ✅ View all reports
- ✅ Review and mark reports as reviewed
- ✅ View all analyzed messages
- ✅ Dashboard with statistics
- ✅ Risk level distribution charts
- ✅ Top toxic keywords analysis

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation with express-validator
- Helmet.js for security headers
- CORS configuration
- Role-based access control
- SQL injection prevention (Prisma ORM)

## 🧪 Testing the Application

1. **Register a new user** at `/register`
2. **Login** at `/login`
3. **Analyze text** at `/analyze`
4. **View dashboard** at `/dashboard`
5. **Access education** at `/education`
6. **Create admin user** and access `/admin` panel

## 📊 Database Schema

- **Users**: User accounts with roles
- **Messages**: Analyzed text messages
- **AnalysisResults**: Detailed toxicity scores
- **Reports**: User-submitted reports

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify DATABASE_URL in `.env` is correct
- Check database credentials

### HuggingFace API Errors
- Verify API key is correct (check HUGGINGFACE_API_KEY in `.env`)
- Check API quota limits (free tier has generous limits)
- If model is loading (503 error), wait a few seconds and retry
- Application will automatically fallback to keyword-based scoring if API fails
- Ensure your HuggingFace token has "Read" permissions

### Port Already in Use
- Change PORT in `.env` file
- Update frontend proxy in `vite.config.ts`

## 📝 Notes

- The application uses HuggingFace Inference API with the `unitary/toxic-bert` model for toxicity detection
- If the API fails or is unavailable, the system automatically falls back to keyword-based scoring
- The HuggingFace model may take a few seconds to load on first request (503 error is normal, just retry)
- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days (configurable)
- Admin users can access additional features via the admin panel

## 🎓 Academic Use

This project is designed for university-level cybersecurity and software engineering courses. It demonstrates:

- Full-stack development practices
- RESTful API design
- Database design and ORM usage
- Authentication and authorization
- AI/ML integration
- Security best practices
- Modern frontend development

## 📄 License

MIT License - Feel free to use this project for educational purposes.

## 👥 Contributing

This is an academic project. For improvements or suggestions, please create an issue or pull request.

## 🙏 Acknowledgments

- HuggingFace and the unitary/toxic-bert model for toxicity detection
- React, Express, and Prisma communities
- All open-source contributors

---

**SafeNet** - Making the internet a safer place, one analysis at a time.

