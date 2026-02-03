import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Documents.css';

export const DocumentsList = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newDocTitle, setNewDocTitle] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await documentService.getDocuments();
      setDocuments(response.data);
    } catch (err) {
      setError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    try {
      const response = await documentService.createDocument(newDocTitle);
      setDocuments([...documents, response.data]);
      setNewDocTitle('');
      navigate(`/document/${response.data._id}`);
    } catch (err) {
      setError('Failed to create document');
    }
  };

  const handleDeleteDocument = async (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await documentService.deleteDocument(id);
        setDocuments(documents.filter((doc) => doc._id !== id));
      } catch (err) {
        setError('Failed to delete document');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="documents-container">
      <nav className="navbar">
        <h1>Collab Platform</h1>
        <div>
          <span>Welcome, {user?.username}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <div className="documents-content">
        <h2>My Documents</h2>

        <form onSubmit={handleCreateDocument} className="create-doc-form">
          <input
            type="text"
            placeholder="Enter document title..."
            value={newDocTitle}
            onChange={(e) => setNewDocTitle(e.target.value)}
          />
          <button type="submit">Create Document</button>
        </form>

        {error && <div className="error">{error}</div>}

        {loading ? (
          <p>Loading documents...</p>
        ) : documents.length === 0 ? (
          <p>No documents yet. Create one to get started!</p>
        ) : (
          <div className="documents-grid">
            {documents.map((doc) => (
              <div key={doc._id} className="document-card">
                <h3>{doc.title}</h3>
                <p className="owner">Owner: {doc.owner.username}</p>
                <p className="collaborators">
                  Collaborators: {doc.collaborators.length}
                </p>
                <p className="updated">
                  Updated: {new Date(doc.updatedAt).toLocaleDateString()}
                </p>
                <div className="card-actions">
                  <button
                    onClick={() => navigate(`/document/${doc._id}`)}
                    className="open-btn"
                  >
                    Open
                  </button>
                  {doc.owner._id === user?.id && (
                    <button
                      onClick={() => handleDeleteDocument(doc._id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsList;
