import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  // 1. useState: Manage notes data and initialize from localStorage
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      return JSON.parse(savedNotes);
    } else {
      return [];
    }
  });

  // State for input field, editing mode, and error validation
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  
  // 2. useRef: Create a reference to the input element for auto-focus
  const inputRef = useRef(null);

  // 3. useEffect: Save notes to localStorage whenever the 'notes' array changes
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  // Optional: Auto-focus input when entering edit mode or on initial load
  useEffect(() => {
    inputRef.current.focus();
  }, [editingId]);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    // Clear error message when user starts typing
    if (e.target.value.trim() !== '') {
      setError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Empty input validation
    if (inputValue.trim() === '') {
      setError('Note cannot be empty!');
      inputRef.current.focus();
      return;
    }

    if (editingId) {
      // Edit existing note
      setNotes(
        notes.map((note) =>
          note.id === editingId
            ? { ...note, text: inputValue, updatedAt: new Date().toLocaleString() }
            : note
        )
      );
      setEditingId(null);
    } else {
      // Add new note
      const newNote = {
        id: crypto.randomUUID(), // Generate unique ID
        text: inputValue,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString(),
      };
      setNotes([newNote, ...notes]);
    }
    
    // Reset input and focus
    setInputValue('');
    inputRef.current.focus();
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setInputValue(note.text);
    setError('');
  };

  const handleDelete = (id) => {
    setNotes(notes.filter((note) => note.id !== id));
    // If the note being deleted is currently being edited, reset the form
    if (editingId === id) {
      setEditingId(null);
      setInputValue('');
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Notes App</h1>
      </header>
      
      <main className="main-content">
        <form className="note-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              ref={inputRef}
              value={inputValue}
              onChange={handleInputChange}
              placeholder="What's on your mind?"
              className={error ? 'input-error' : ''}
            />
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Note' : 'Add Note'}
            </button>
          </div>
          {error && <p className="error-text">{error}</p>}
        </form>

        <div className="notes-list">
          {notes.length === 0 ? (
            <div className="empty-state">
              <p>No notes yet. Add your first note above!</p>
            </div>
          ) : (
            notes.map((note) => (
              <div 
                key={note.id} 
                className={`note-card ${editingId === note.id ? 'editing' : ''}`}
              >
                <div className="note-content">
                  <p className="note-text">{note.text}</p>
                  <span className="note-timestamp">
                    {note.updatedAt === note.createdAt 
                      ? `Created: ${note.createdAt}` 
                      : `Updated: ${note.updatedAt}`}
                  </span>
                </div>
                <div className="note-actions">
                  <button 
                    onClick={() => handleEdit(note)} 
                    className="btn btn-secondary"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(note.id)} 
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
