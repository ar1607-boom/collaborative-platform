# Real-time Collaboration Platform

A complete real-time collaborative document editing platform built with Node.js, React, and WebSockets.

## Features

✅ **User Authentication**
- Register new users with email and password
- Secure login with JWT tokens
- Password hashing with bcryptjs

✅ **Document Management**
- Create and manage documents
- Real-time collaborative editing with multiple users
- Add collaborators to documents
- Document ownership and access control

✅ **Real-time Collaboration**
- WebSocket-based real-time updates using Socket.io
- Live cursor position tracking
- Instant content synchronization across all connected users
- Auto-save functionality with debouncing

✅ **Version Control**
- Complete version history for each document
- Revert to previous versions
- Track author and timestamp for each version
- Version descriptions and annotations

✅ **Responsive UI**
- Clean, modern interface
- Mobile-friendly design
- Real-time visual feedback
- Intuitive document management dashboard

## Project Structure

```
project infinite locus/
├── server/                    # Backend Node.js application
│   ├── src/
│   │   ├── models/           # MongoDB schemas
│   │   ├── routes/           # API endpoints
│   │   ├── middleware/       # Authentication middleware
│   │   ├── utils/            # Utility functions
│   │   └── server.js         # Main server file
│   ├── package.json
│   └── .env.example
│
└── client/                    # Frontend React application
    ├── src/
    │   ├── pages/           # Page components
    │   ├── components/      # Reusable components
    │   ├── services/        # API and Socket services
    │   ├── context/         # React context providers
    │   ├── styles/          # CSS styles
    │   ├── App.js
    │   └── index.js
    ├── public/              # Static files
    ├── package.json
    └── .env.example
```

## Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Socket.io** - Real-time communication
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Socket.io Client** - Real-time client
- **Axios** - HTTP requests
- **CSS3** - Styling

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or remote connection string)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
MONGODB_URI=mongodb://localhost:27017/collab-platform
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

5. Start the server:
```bash
npm start
```

For development with hot reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update `.env` if needed (default should work for local development):
```
REACT_APP_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Documents
- `POST /api/documents` - Create document
- `GET /api/documents` - List user's documents
- `GET /api/documents/:id` - Get document details
- `PUT /api/documents/:id` - Update document content
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/:id/collaborators` - Add collaborator
- `GET /api/documents/:id/versions` - Get version history
- `POST /api/documents/:id/revert/:versionId` - Revert to version

## WebSocket Events

### Client to Server
- `setUserId` - Set current user ID
- `joinDocument` - Join a document
- `editDocument` - Send content changes
- `saveDocument` - Save document
- `cursorMove` - Update cursor position
- `leaveDocument` - Leave document

### Server to Client
- `documentLoaded` - Document state sent on join
- `documentEdited` - Content update from other users
- `documentSaved` - Save confirmation
- `userJoined` - User joined document
- `userLeft` - User left document
- `cursorUpdate` - Cursor position update
- `error` - Error message

## Usage

1. **Register** - Create a new account with email and password
2. **Create Document** - Click "Create Document" and enter a title
3. **Edit** - Open a document to start editing in real-time
4. **Collaborate** - Share document link or add collaborators by email (coming soon)
5. **Version Control** - Click "Versions" to view history and revert changes

## Features Demonstration

### Real-time Collaboration
- Open the same document in multiple browser tabs/windows
- Start typing in one - see changes appear instantly in others

### Version Control
- Make edits and save
- Click "Versions" button to see all previous versions
- Click "Revert" on any version to restore it

### Auto-Save
- Changes are automatically saved every 2 seconds
- No need to manually click save
- Saves are tracked in version history

## Future Enhancements

- [ ] Rich text editor (formatting, lists, etc.)
- [ ] User search and invitation system
- [ ] Document sharing with permissions
- [ ] Comments and mentions
- [ ] Document templates
- [ ] Export to PDF/Word
- [ ] Conflict resolution UI
- [ ] Offline support
- [ ] Real-time presence indicators
- [ ] Full-text search

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify database name is correct

### Socket.io Connection Issues
- Ensure server is running on the correct port
- Check CORS settings in server.js
- Verify `REACT_APP_API_URL` in client `.env`

### Port Already in Use
- Change PORT in server `.env`
- Change port in client proxy settings

## License

MIT

## Support

For issues and questions, please create an issue in the project repository.
