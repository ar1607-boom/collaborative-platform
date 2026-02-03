# Collab Platform - Client

Frontend React application for the real-time collaboration platform.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm build
```

## Environment Variables

Create a `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Project Structure

```
src/
├── pages/               # Page components
│   ├── Login.js
│   ├── Register.js
│   ├── DocumentsList.js
│   └── Editor.js
├── components/          # Reusable components
│   └── ProtectedRoute.js
├── services/           # API and Socket clients
│   ├── api.js
│   └── socket.js
├── context/            # React context
│   └── AuthContext.js
├── styles/             # CSS files
│   ├── Auth.css
│   ├── Documents.css
│   └── Editor.css
├── App.js             # Main app component
└── index.js           # Entry point
```

## Features

### Authentication Pages
- Login page with email/password
- Register page with username, email, password confirmation
- JWT token stored in localStorage
- Automatic token validation on app load

### Documents Dashboard
- View all documents (owned or collaborating)
- Create new documents
- Delete owned documents
- Quick access to open documents

### Editor Page
- Real-time collaborative editing
- Automatic document saving every 2 seconds
- Version history view
- Revert to previous versions
- Collaborator list
- Add collaborators (feature coming soon)

## Components

### Pages

**Login.js**
- Email and password authentication
- Error handling
- Link to register page

**Register.js**
- New user registration
- Password confirmation validation
- Error handling
- Link to login page

**DocumentsList.js**
- Display documents grid
- Create new document form
- Delete document functionality
- Document metadata (owner, collaborators, updated date)

**Editor.js**
- Live text editor
- Real-time content sync
- Version history modal
- Collaborator panel
- Auto-save indicator

### Context

**AuthContext.js**
- User authentication state
- Login/register/logout functions
- Token management
- Loading state

### Services

**api.js**
- Axios instance with auth headers
- All REST API calls
- Token injection in requests

**socket.js**
- Socket.io initialization
- Connection management
- Event listeners setup

## Styling

All components use CSS with:
- Gradient backgrounds (purple/blue theme)
- Responsive grid layout
- Smooth transitions
- Mobile-friendly design
- Dark mode ready

## Authentication Flow

1. User registers with username, email, password
2. Server returns JWT token
3. Token stored in localStorage
4. Token sent in Authorization header for all requests
5. Automatic logout if token is invalid

## Real-time Editing Flow

1. User opens document
2. Joins room via WebSocket
3. Edits trigger immediate broadcast to other users
4. Every 2 seconds, changes auto-save
5. Version is created on save
6. Other users receive updates in real-time

## Building for Production

```bash
npm run build
```

Creates optimized production build in `build/` directory.

## Environment Setup

### Development
```
REACT_APP_API_URL=http://localhost:5000/api
```

### Production
```
REACT_APP_API_URL=https://api.example.com/api
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Code splitting with React Router
- Auto-save debouncing (2 seconds)
- Socket event throttling
- Lazy loading of documents
- Optimized re-renders with useCallback

## Future Enhancements

- Rich text editor integration
- Real-time user cursors
- Inline comments
- Document permissions UI
- Export functionality
- Dark mode toggle
