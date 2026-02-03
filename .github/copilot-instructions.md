# Real-time Collaboration Platform - Development Instructions

## Project Overview

This is a full-stack real-time collaboration platform allowing multiple users to edit documents simultaneously with WebSocket support, user authentication, and version control.

## Architecture

### Backend (Node.js + Express)
- RESTful API for auth and document management
- WebSocket server (Socket.io) for real-time updates
- MongoDB for data persistence
- JWT authentication

### Frontend (React)
- Responsive UI for document management
- Real-time editor with auto-save
- Version history and revert functionality
- Context-based state management

## Key Technologies

- **Backend:** Node.js, Express, MongoDB, Socket.io, JWT
- **Frontend:** React, React Router, Socket.io Client, Axios
- **Database:** MongoDB
- **Authentication:** JWT + bcryptjs

## Development Workflow

### Setup
1. See SETUP.md for complete installation instructions
2. Ensure MongoDB is running locally or configured
3. Install dependencies: `npm install` in both `/server` and `/client`
4. Create `.env` files from `.env.example`

### Running the Project
```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Backend
cd server
npm run dev

# Terminal 3: Frontend
cd client
npm start
```

## Key Features Implementation

### 1. User Authentication
- Located: `server/src/routes/auth.js`
- Register/login endpoints with password hashing
- JWT token generation and validation
- Protected routes with auth middleware

### 2. Document Management
- Located: `server/src/routes/documents.js`
- Create, read, update, delete operations
- Collaborator management
- Owner-based access control

### 3. Real-time Collaboration
- Located: `server/src/server.js` (Socket.io section)
- WebSocket connections for live editing
- Content broadcasting to all connected users
- User presence tracking

### 4. Version Control
- Embedded in Document model: `server/src/models/Document.js`
- Automatic version creation on save
- Revert functionality to previous versions
- Author and timestamp tracking

## Code Structure Guidelines

### Server
- `models/` - Database schemas only
- `routes/` - API endpoint handlers
- `middleware/` - Authentication and validation
- `utils/` - Helper functions (token generation, etc.)
- `server.js` - Express app and Socket.io setup

### Client
- `pages/` - Full page components (Login, Register, etc.)
- `components/` - Reusable UI components
- `services/` - API calls and Socket.io client
- `context/` - Global state (Authentication)
- `styles/` - CSS files per page/component

## Common Development Tasks

### Adding a New API Endpoint

1. Define route in `server/src/routes/documents.js` or create new file
2. Add mongoose queries for data
3. Include authentication middleware if needed
4. Create service function in `client/src/services/api.js`
5. Use in React component via imported service

### Adding Real-time Feature

1. Emit event from client in `Editor.js`:
   ```javascript
   socketRef.current.emit('eventName', data);
   ```

2. Listen for event in server `server.js`:
   ```javascript
   socket.on('eventName', (data) => {
     // Handle event
     socket.to(`doc:${docId}`).emit('response', result);
   });
   ```

3. Listen for response in client:
   ```javascript
   socket.on('response', (data) => {
     // Handle response
   });
   ```

### Adding Version Control

Already implemented! To extend:
1. Modify Document schema in `server/src/models/Document.js`
2. Update routes to use new version fields
3. Update UI in `Editor.js` to display new info

## Database Queries

### Get user's documents:
```javascript
Document.find({
  $or: [
    { owner: userId },
    { collaborators: userId }
  ]
})
```

### Add collaborator:
```javascript
doc.collaborators.push(newUserId);
await doc.save();
```

### Create version:
```javascript
doc.versions.push({
  versionNumber: nextNumber,
  content: previousContent,
  author: userId,
  description: 'Auto-save'
});
```

## Security Considerations

- ✅ Password hashing with bcryptjs
- ✅ JWT token-based auth
- ✅ Owner-based document access control
- ✅ Collaborator validation
- ⚠️ TODO: Rate limiting
- ⚠️ TODO: Input sanitization
- ⚠️ TODO: CORS refinement for production

## Performance Notes

- Auto-save debounced to 2 seconds
- WebSocket event throttling (basic implementation)
- Database indexing recommended on `owner` and `collaborators` fields
- Consider caching for frequently accessed documents

## Testing Workflow

1. **Auth Testing:**
   - Register new account
   - Login with correct/incorrect credentials
   - Access protected routes

2. **Document Testing:**
   - Create/read/update/delete operations
   - Owner vs collaborator permissions
   - Collaborator management

3. **Real-time Testing:**
   - Open same doc in 2+ browser tabs
   - Edit in one, verify changes appear instantly
   - Test with network lag simulation

4. **Version Testing:**
   - Make edits and save
   - View version history
   - Revert to old versions
   - Verify content is restored

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Socket connection fails | Check server running, verify URLs in .env |
| MongoDB connection error | Start mongod, verify connection string |
| CORS errors | Update CLIENT_URL in server .env |
| Hot reload not working | Check nodemon installation, restart terminal |
| Real-time updates not syncing | Verify socket room names match (doc:docId) |

## Future Enhancements

High Priority:
- Rich text editor (formatting, styles)
- User search and email-based invitations
- Document permissions (view/edit/admin)

Medium Priority:
- Comments and mentions
- Export functionality (PDF, Word)
- Document sharing links
- Offline editing with sync

Low Priority:
- Dark mode
- Keyboard shortcuts
- Document templates
- Analytics/audit logs

## Code Style

- Use ES6+ syntax (const/let, arrow functions, async/await)
- Comment complex logic
- Keep functions small and focused
- Use meaningful variable names
- Consistent indentation (2 spaces)

## Git Workflow

```bash
git checkout -b feature/feature-name
# Make changes
git add .
git commit -m "feat: description of change"
git push origin feature/feature-name
# Create PR for review
```

## Debugging

### Client (React)
- React DevTools browser extension
- Console for logs: `console.log()`
- Network tab to inspect API calls
- Socket.io tab in DevTools

### Server (Node.js)
- Console logs with timestamps
- Use `console.error()` for errors
- Debug mode: `node --inspect src/server.js`
- VS Code debugger integration available

## Environment Setup for New Developers

1. Clone the repository
2. Follow SETUP.md for installation
3. Verify MongoDB connection
4. Create `.env` files
5. Run all three services (MongoDB, Backend, Frontend)
6. Test with provided test cases

---

**Last Updated:** February 3, 2026
**Project:** Real-time Collaboration Platform v1.0.0
