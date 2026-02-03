const express = require('express');
const Document = require('../models/Document');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create document
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const doc = new Document({
      title,
      owner: req.userId,
      collaborators: [req.userId],
      versions: [{
        versionNumber: 1,
        content: '',
        author: req.userId,
        description: 'Initial version'
      }]
    });

    await doc.save();
    await doc.populate('owner collaborators', 'username email');
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all documents for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const docs = await Document.find({
      $or: [
        { owner: req.userId },
        { collaborators: req.userId }
      ]
    }).populate('owner collaborators', 'username email');

    res.json(docs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get document by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id).populate('owner collaborators versions.author', 'username email');

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check if user has access
    if (doc.owner._id.toString() !== req.userId && !doc.collaborators.some(c => c._id.toString() === req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update document
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { content, description } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check permissions
    if (doc.owner._id.toString() !== req.userId && !doc.collaborators.some(c => c._id.toString() === req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Save current content as version
    if (content && content !== doc.content) {
      const versionNumber = (doc.versions[doc.versions.length - 1]?.versionNumber || 0) + 1;
      doc.versions.push({
        versionNumber,
        content: doc.content,
        author: req.userId,
        description: description || `Version ${versionNumber}`
      });

      doc.content = content;
    }

    await doc.save();
    await doc.populate('owner collaborators versions.author', 'username email');
    res.json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add collaborator
router.post('/:id/collaborators', authMiddleware, async (req, res) => {
  try {
    const { email } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Only owner can add collaborators
    if (doc.owner._id.toString() !== req.userId) {
      return res.status(403).json({ error: 'Only owner can add collaborators' });
    }

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find user by email
    const User = require('../models/User');
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'User not found with that email. Please check the email/username.' });
    }

    const collaboratorUserId = user._id.toString();

    // Check if already a collaborator
    if (doc.collaborators.some(c => c._id?.toString() === collaboratorUserId || c.toString() === collaboratorUserId)) {
      return res.status(400).json({ error: 'User is already a collaborator' });
    }

    // Prevent adding self
    if (doc.owner._id.toString() === collaboratorUserId) {
      return res.status(400).json({ error: 'Owner is already a collaborator' });
    }

    doc.collaborators.push(collaboratorUserId);
    await doc.save();

    await doc.populate('owner collaborators', 'username email');
    res.json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get version history
router.get('/:id/versions', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id).populate('versions.author', 'username email');

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json(doc.versions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revert to version
router.post('/:id/revert/:versionId', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check permissions
    if (doc.owner._id.toString() !== req.userId && !doc.collaborators.some(c => c._id.toString() === req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const version = doc.versions.id(req.params.versionId);
    if (!version) {
      return res.status(404).json({ error: 'Version not found' });
    }

    // Save current content as a new version before reverting
    const currentVersionNumber = (doc.versions[doc.versions.length - 1]?.versionNumber || 0) + 1;
    doc.versions.push({
      versionNumber: currentVersionNumber,
      content: doc.content,
      author: req.userId,
      description: `Reverted from version ${version.versionNumber}`
    });

    doc.content = version.content;
    await doc.save();
    await doc.populate('owner collaborators versions.author', 'username email');
    res.json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete document
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Only owner can delete
    if (doc.owner._id.toString() !== req.userId) {
      return res.status(403).json({ error: 'Only owner can delete' });
    }

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
