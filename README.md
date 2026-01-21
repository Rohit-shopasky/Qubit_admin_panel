<p align="center">
  <h1 align="center">📰 News Admin Panel</h1>
  <p align="center">Modern Admin Dashboard for News Management</p>
  <p align="center">A powerful, AI-enhanced admin panel for creating, managing, and publishing news articles with intelligent content processing.</p>
</p>

<p align="center">
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-19.1-61dafb?logo=react&logoColor=white" alt="React"></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-7.1-646cff?logo=vite&logoColor=white" alt="Vite"></a>
  <a href="https://mui.com/"><img src="https://img.shields.io/badge/MUI-7.3-007fff?logo=mui&logoColor=white" alt="Material-UI"></a>
  <img src="https://img.shields.io/badge/license-Private-red.svg" alt="License">
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-project-structure">Documentation</a>
</p>

---

## ✨ Features

<table>
<tr>
<td>

### 📝 Content Management
- Full CRUD operations for news articles
- Rich text editing with validation
- Image upload and management
- Source attribution tracking
- Publication date control

</td>
<td>

### 🤖 AI Enhancement
- Automatic content enrichment
- Intelligent metadata extraction
- Smart categorization suggestions
- Content quality scoring (1-100)

</td>
</tr>
<tr>
<td>

### 📊 Organization
- Hierarchical categories & subcategories
- Dynamic tagging system
- Advanced filtering options
- Bulk operations support

</td>
<td>

### 🔐 Security & UX
- JWT-based authentication
- Protected route system
- Role-based access control
- Real-time notifications
- Responsive mobile design

</td>
</tr>
</table>

## 🛠️ Tech Stack

### Frontend Core
```
React 19.1          • Modern UI library with hooks
TypeScript 5.9      • Type-safe development
Vite 7.1            • Lightning-fast build tool
```

### State & Data
```
Redux Toolkit       • Predictable state management
Axios               • Promise-based HTTP client
React Router DOM    • Declarative routing
```

### UI Framework
```
Material-UI 7.3     • Comprehensive component library
Tailwind CSS 4.1    • Utility-first styling
Framer Motion       • Smooth animations
Lucide React        • Beautiful icons
```

### Forms & Validation
```
React Hook Form     • Performant form handling
Yup                 • Schema-based validation
```

## 🚀 Getting Started

### Prerequisites

```bash
Node.js >= 16.x
npm >= 8.x
```

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/admin-panel-frontend.git
   cd admin-panel-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Update the environment variables with your API endpoints.

4. **Start development server**
   ```bash
   npm run dev
   ```
   
   🎉 Application will open at `http://localhost:5173`

### Build for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview
```

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build optimized production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint for code quality |

## 📁 Project Structure

```
admin-panel-frontend/
│
├── public/                  # Static assets
│   └── manifest.json
│
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── RootRedirect.tsx
│   │
│   ├── features/            # Feature-based modules
│   │   └── auth/
│   │       ├── authService.ts
│   │       └── authSlice.ts
│   │
│   ├── hooks/               # Custom React hooks
│   │   └── useAppSelector.ts
│   │
│   ├── pages/               # Page components
│   │   ├── Login.tsx
│   │   ├── PostForm.tsx
│   │   ├── ReviewNewsPage.tsx
│   │   ├── TagForm.tsx
│   │   └── ViewAllNews.tsx
│   │
│   ├── types/               # TypeScript definitions
│   │   ├── form.ts
│   │   ├── news.ts
│   │   └── tag.ts
│   │
│   ├── utils/               # Utility functions
│   │   ├── axiosConfig.ts
│   │   └── validationSchema.ts
│   │
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Application entry
│   ├── store.ts             # Redux store
│   └── index.css            # Global styles
│
├── eslint.config.js         # ESLint configuration
├── tsconfig.json            # TypeScript config
├── vite.config.ts           # Vite configuration
└── package.json             # Dependencies & scripts
```

## 🔧 Configuration

### Environment Variables

The application requires the following environment variables:

```env
VITE_POST_NEWS_API_URL      # API endpoint for creating news
VITE_UPDATE_NEWS_API_URL    # API endpoint for updating news
VITE_GET_CATEGORIES_API_URL # API endpoint for categories
VITE_REJECT_NEWS_API_URL    # API endpoint for rejecting news
VITE_APPROVE_NEWS_API_URL   # API endpoint for AI approval
VITE_GET_TAGS_API_URL       # API endpoint for tags
```

See `.env.example` for reference.

## 🎨 Key Features Explained

### Article Workflow

```mermaid
graph LR
    A[Create Article] --> B[AI Enhancement]
    B --> C[Review]
    C --> D{Approve?}
    D -->|Yes| E[Publish]
    D -->|No| F[Reject]
    E --> G[View All News]
```

### Form Validation

- Real-time field validation
- Schema-based validation with Yup
- URL format checking
- Date format validation
- Score range validation (1-100)
- Required field enforcement

### Responsive Design

Built mobile-first with breakpoints:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style

- Follow TypeScript best practices
- Use functional components with hooks
- Maintain consistent formatting (ESLint)
- Write meaningful commit messages

## 📄 License

This project is private and proprietary. Unauthorized copying or distribution is prohibited.

## 📞 Support

For issues, questions, or suggestions, please open an issue on GitHub.

<p align="center">
  <strong>Built with ❤️ using React, TypeScript, and Material-UI</strong>
  <br>
  ⭐ Star this repository if you find it helpful!
</p>
