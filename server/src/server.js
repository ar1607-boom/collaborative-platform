require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const documentRoutes = require('./routes/documents');
const Document = require('./models/Document');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/collab-platform')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// WebSocket handling
const activeDocuments = new Map();
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Store socket connection
  socket.on('setUserId', (userId) => {
    userSockets.set(userId, socket.id);
    socket.userId = userId;
  });

  // Join document
  socket.on('joinDocument', async (docId) => {
    socket.join(`doc:${docId}`);

    // Send current document state to joining user
    try {
      const doc = await Document.findById(docId).populate('collaborators', 'username email');
      socket.emit('documentLoaded', doc);

      // Notify others that user joined
      socket.to(`doc:${docId}`).emit('userJoined', {
        userId: socket.userId,
        docId
      });
    } catch (error) {
      socket.emit('error', { message: 'Failed to load document' });
    }
  });

  // Handle document edits
  socket.on('editDocument', async (data) => {
    const { docId, content, cursorPosition } = data;

    // Broadcast edit to all users in document
    socket.to(`doc:${docId}`).emit('documentEdited', {
      content,
      userId: socket.userId,
      cursorPosition,
      timestamp: new Date()
    });

    // Save to database periodically (debounced in client)
    // This prevents too frequent database writes
    if (!activeDocuments.has(docId)) {
      activeDocuments.set(docId, { content, lastSaved: Date.now() });
    } else {
      activeDocuments.get(docId).content = content;
    }
  });

  // Save document
  socket.on('saveDocument', async (data) => {
    const { docId, content, description } = data;

    try {
      const doc = await Document.findById(docId);
      if (doc) {
        // Save version
        const versionNumber = (doc.versions[doc.versions.length - 1]?.versionNumber || 0) + 1;
        doc.versions.push({
          versionNumber,
          content: doc.content,
          author: socket.userId,
          description: description || `Auto-save`
        });

        doc.content = content;
        doc.updatedAt = new Date();
        await doc.save();

        // Notify all users of save
        io.to(`doc:${docId}`).emit('documentSaved', {
          docId,
          timestamp: new Date(),
          versionNumber
        });

        activeDocuments.delete(docId);
      }
    } catch (error) {
      socket.emit('error', { message: 'Failed to save document' });
    }
  });

  // Handle cursor position
  socket.on('cursorMove', (data) => {
    const { docId, position, userId } = data;
    socket.to(`doc:${docId}`).emit('cursorUpdate', {
      userId,
      position,
      timestamp: new Date()
    });
  });

  // Leave document
  socket.on('leaveDocument', (docId) => {
    socket.leave(`doc:${docId}`);
    io.to(`doc:${docId}`).emit('userLeft', {
      userId: socket.userId,
      docId
    });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (socket.userId) {
      userSockets.delete(socket.userId);
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
