import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getBoards, createBoard, deleteBoard } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [boards, setBoards] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newBoard, setNewBoard] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);
  const { user, logoutUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const res = await getBoards();
      setBoards(res.data);
    } catch (err) {
      console.error('Failed to load boards:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBoard.title.trim()) return;
    try {
      await createBoard(newBoard);
      setNewBoard({ title: '', description: '' });
      setShowCreate(false);
      addToast('Board created successfully!');
      fetchBoards();
    } catch (err) {
      console.error('Failed to create board:', err);
      addToast('Failed to create board', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this board?')) return;
    try {
      await deleteBoard(id);
      addToast('Board deleted');
      fetchBoards();
    } catch (err) {
      console.error('Failed to delete board:', err);
      addToast('Failed to delete board', 'error');
    }
  };

  return (
    <div className="dashboard">
      <nav className="dash-nav">
        <div className="dash-nav-brand">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="var(--accent-primary)"/>
            <path d="M8 10H14V22H8V10Z" fill="white" opacity="0.8"/>
            <path d="M18 8H24V18H18V8Z" fill="white"/>
            <path d="M18 20H24V24H18V20Z" fill="white" opacity="0.5"/>
          </svg>
          <span>TaskFlow</span>
        </div>
        <div className="dash-nav-user">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/profile')}>
            Profile
          </button>
          <button className="btn btn-secondary btn-sm" onClick={logoutUser}>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="dash-main">
        <div className="dash-header">
          <div>
            <h1>My Boards</h1>
            <p>Manage your tasks with drag-and-drop Kanban boards</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? '✕ Cancel' : '+ New Board'}
          </button>
        </div>

        {showCreate && (
          <form className="dash-create animate-fade" onSubmit={handleCreate}>
            <div className="form-group">
              <label htmlFor="board-title">Board Title</label>
              <input
                id="board-title"
                className="input"
                type="text"
                placeholder="e.g., Sprint #4"
                value={newBoard.title}
                onChange={(e) => setNewBoard({ ...newBoard, title: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="board-desc">Description (optional)</label>
              <input
                id="board-desc"
                className="input"
                type="text"
                placeholder="What's this board for?"
                value={newBoard.description}
                onChange={(e) => setNewBoard({ ...newBoard, description: e.target.value })}
              />
            </div>
            <button className="btn btn-primary" type="submit">Create Board</button>
          </form>
        )}

        {loading ? (
          <div className="dash-loading">
            <div className="dash-skeleton" />
            <div className="dash-skeleton" />
            <div className="dash-skeleton" />
          </div>
        ) : boards.length === 0 ? (
          <div className="dash-empty animate-fade">
            <div className="dash-empty-icon">📋</div>
            <h2>No boards yet</h2>
            <p>Create your first board to start organizing tasks</p>
          </div>
        ) : (
          <div className="dash-grid animate-fade">
            {boards.map((board, i) => (
              <div
                key={board.id}
                className="dash-card"
                style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => navigate(`/board/${board.id}`)}
              >
                <div className="dash-card-accent" />
                <div className="dash-card-body">
                  <h3>{board.title}</h3>
                  {board.description && <p className="dash-card-desc">{board.description}</p>}
                  <div className="dash-card-meta">
                    <span>{board.columnCount} columns</span>
                    <span>·</span>
                    <span>{board.taskCount} tasks</span>
                  </div>
                </div>
                <button
                  className="dash-card-delete btn-icon"
                  onClick={(e) => { e.stopPropagation(); handleDelete(board.id); }}
                  title="Delete board"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
