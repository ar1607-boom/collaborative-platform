# Collab Platform - Server

Backend for the real-time collaboration platform.

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start server
npm start

# Development with auto-reload
npm run dev
```

## Environment Variables

Create a `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/collab-platform
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

## API Routes

All routes require Bearer token in Authorization header except auth routes.

### Auth Routes (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /me` - Get current user (requires auth)

### Document Routes (`/api/documents`)
- `POST /` - Create document
- `GET /` - List all documents (owned or collaborated)
- `GET /:id` - Get document details
- `PUT /:id` - Update document content
- `DELETE /:id` - Delete document
- `POST /:id/collaborators` - Add collaborator
- `GET /:id/versions` - Get version history
- `POST /:id/revert/:versionId` - Revert to version

## Technologies

- Express.js - Web framework
- MongoDB - Database
- Socket.io - WebSocket support
- JWT - Authentication
- bcryptjs - Password hashing

## Project Structure

```
src/
├── models/          # MongoDB models
│   ├── User.js
│   └── Document.js
├── routes/          # API endpoints
│   ├── auth.js
│   └── documents.js
├── middleware/      # Custom middleware
│   └── auth.js
├── utils/          # Utility functions
│   └── tokenUtils.js
└── server.js       # Main entry point
```

## Database Schema

### User
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  createdAt: Date
}
```

### Document
```javascript
{
  title: String (required),
  content: String,
  owner: ObjectId (User),
  collaborators: [ObjectId] (User),
  versions: [{
    versionNumber: Number,
    content: String,
    author: ObjectId,
    timestamp: Date,
    description: String
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## WebSocket Implementation

### Connection Flow
1. Client connects to socket.io server
2. Client emits 'setUserId' with their ID
3. Client emits 'joinDocument' to subscribe to document updates

### Real-time Events

**Sending edits:**
```javascript
socket.emit('editDocument', {
  docId: 'doc_id',
  content: 'new content',
  cursorPosition: 100
});
```

**Saving document:**
```javascript
socket.emit('saveDocument', {
  docId: 'doc_id',
  content: 'content to save',
  description: 'optional description'
});
```

**Receiving updates:**
```javascript
socket.on('documentEdited', (data) => {
  // Handle update from other users
});

socket.on('documentSaved', (data) => {
  // Handle save confirmation
});
```

## Development Notes

- Auto-save debouncing: 2 seconds (configurable)
- Token expiration: 7 days
- Password requirements: Minimum 6 characters
- Session management: JWT-based (stateless)
