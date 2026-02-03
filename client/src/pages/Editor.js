import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentService } from '../services/api';
import { getSocket, initSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import '../styles/Editor.css';

export const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [document, setDocument] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState([]);
  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const contentRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    loadDocument();
    initializeSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leaveDocument', id);
      }
    };
  }, [id]);

  const loadDocument = async () => {
    try {
      const response = await documentService.getDocument(id);
      setDocument(response.data);
      setContent(response.data.content);
      setLoading(false);
    } catch (err) {
      setError('Failed to load document');
      setLoading(false);
    }
  };

  const initializeSocket = () => {
    const socket = initSocket();
    socketRef.current = socket;

    socket.emit('setUserId', user?.id);
    socket.emit('joinDocument', id);

    socket.on('documentLoaded', (doc) => {
      setDocument(doc);
      setContent(doc.content);
    });

    socket.on('documentEdited', (data) => {
      if (data.userId !== user?.id) {
        setContent(data.content);
      }
    });

    socket.on('documentSaved', (data) => {
      console.log('Document saved', data);
    });

    socket.on('userJoined', (data) => {
      console.log('User joined:', data.userId);
      setActiveUsers((prev) => [...new Set([...prev, data.userId])]);
    });

    socket.on('userLeft', (data) => {
      console.log('User left:', data.userId);
      setActiveUsers((prev) => prev.filter((uid) => uid !== data.userId));
    });

    socket.on('error', (data) => {
      setError(data.message);
    });
  };

  const handleContentChange = useCallback(
    (e) => {
      const newContent = e.target.value;
      setContent(newContent);

      // Emit edit to other users
      if (socketRef.current) {
        socketRef.current.emit('editDocument', {
          docId: id,
          content: newContent,
          cursorPosition: e.target.selectionStart,
        });
      }

      // Auto-save with debounce
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      setIsSaving(true);
      saveTimeoutRef.current = setTimeout(() => {
        handleSaveDocument(newContent);
      }, 2000);
    },
    [id]
  );

  const handleSaveDocument = async (contentToSave) => {
    try {
      const response = await documentService.updateDocument(
        id,
        contentToSave,
        'Manual save'
      );
      setDocument(response.data);
      setIsSaving(false);

      if (socketRef.current) {
        socketRef.current.emit('saveDocument', {
          docId: id,
          content: contentToSave,
          description: 'Manual save',
        });
      }
    } catch (err) {
      setError('Failed to save document');
      setIsSaving(false);
    }
  };

  const handleLoadVersions = async () => {
    try {
      const response = await documentService.getVersions(id);
      setVersions(response.data);
      setShowVersions(true);
    } catch (err) {
      setError('Failed to load versions');
    }
  };

  const handleRevertToVersion = async (versionId) => {
    try {
      const response = await documentService.revertToVersion(id, versionId);
      setDocument(response.data);
      setContent(response.data.content);
      setShowVersions(false);
    } catch (err) {
      setError('Failed to revert to version');
    }
  };

  const handleAddCollaborator = async (e) => {
    e.preventDefault();
    if (!collaboratorEmail.trim()) return;

    try {
      const response = await documentService.addCollaborator(id, collaboratorEmail);
      setDocument(response.data);
      setCollaboratorEmail('');
      setSuccessMessage('Collaborator added successfully!');
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to add collaborator. Please check the email/username.');
      // Clear error after 4 seconds
      setTimeout(() => setError(''), 4000);
      console.error(err);
    }
  };

  if (loading) {
    return <div className="editor-container">Loading document...</div>;
  }

  if (error) {
    return <div className="editor-container error">{error}</div>;
  }

  return (
    <div className="editor-container">
      <div className="editor-header">
        <button onClick={() => navigate('/documents')} className="back-btn">
          ← Back
        </button>
        <h1>{document?.title}</h1>
        <div className="header-actions">
          <button
            onClick={handleLoadVersions}
            className="versions-btn"
            title="View version history"
          >
            📜 Versions
          </button>
          <span className={`save-status ${isSaving ? 'saving' : ''}`}>
            {isSaving ? 'Saving...' : 'Saved'}
          </span>
        </div>
      </div>

      <div className="editor-info">
        <div className="collaborators-section">
          <h3>Collaborators ({document?.collaborators.length})</h3>
          <ul className="collaborators-list">
            {document?.collaborators.map((collab) => (
              <li key={collab._id}>
                {collab.username}
                {collab._id === document?.owner._id && ' (Owner)'}
              </li>
            ))}
          </ul>
          {document?.owner._id?.toString() === user?.id?.toString() && (
            <form onSubmit={handleAddCollaborator} className="add-collab-form">
              <input
                type="email"
                placeholder="Add collaborator email..."
                value={collaboratorEmail}
                onChange={(e) => setCollaboratorEmail(e.target.value)}
              />
              <button type="submit">Add</button>
            </form>
          )}
          {successMessage && (
            <div className="success-message">{successMessage}</div>
          )}
        </div>
      </div>

      <textarea
        ref={contentRef}
        value={content}
        onChange={handleContentChange}
        className="editor-textarea"
        placeholder="Start typing..."
      />

      {showVersions && (
        <div className="versions-modal">
          <div className="versions-content">
            <h2>Version History</h2>
            <button
              onClick={() => setShowVersions(false)}
              className="close-btn"
            >
              ✕
            </button>
            {versions.length === 0 ? (
              <p>No previous versions</p>
            ) : (
              <ul className="versions-list">
                {versions.map((version) => (
                  <li key={version._id} className="version-item">
                    <span className="version-number">v{version.versionNumber}</span>
                    <span className="version-author">
                      by {version.author?.username}
                    </span>
                    <span className="version-date">
                      {new Date(version.timestamp).toLocaleString()}
                    </span>
                    <span className="version-description">
                      {version.description}
                    </span>
                    <button
                      onClick={() => handleRevertToVersion(version._id)}
                      className="revert-btn"
                    >
                      Revert
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
