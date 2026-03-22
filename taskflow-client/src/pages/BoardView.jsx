import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { getBoard, createColumn, createTask, moveTask, deleteTask, deleteColumn, updateTask } from '../services/api';
import { useToast } from '../context/ToastContext';
import TaskModal from '../components/TaskModal';
import './BoardView.css';

const COLUMN_COLORS = ['var(--col-todo)', 'var(--col-progress)', 'var(--col-done)', 'var(--col-default)', '#a29bfe', '#fd79a8', '#fdcb6e'];

export default function BoardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddCol, setShowAddCol] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [addingTaskTo, setAddingTaskTo] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium' });
  const [selectedTask, setSelectedTask] = useState(null);
  const { addToast } = useToast();

  useEffect(() => { fetchBoard(); }, [id]);

  const fetchBoard = async () => {
    try {
      const res = await getBoard(id);
      setBoard(res.data);
    } catch (err) {
      console.error('Failed to load board:', err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const taskId = parseInt(draggableId.replace('task-', ''));
    const destColId = parseInt(destination.droppableId.replace('col-', ''));

    // Optimistic update
    const newBoard = { ...board };
    const srcCol = newBoard.columns.find(c => c.id === parseInt(source.droppableId.replace('col-', '')));
    const destCol = newBoard.columns.find(c => c.id === destColId);
    const [movedTask] = srcCol.taskCards.splice(source.index, 1);
    destCol.taskCards.splice(destination.index, 0, movedTask);
    setBoard(newBoard);

    try {
      await moveTask(taskId, { targetColumnId: destColId, newPosition: destination.index });
    } catch (err) {
      console.error('Failed to move task:', err);
      fetchBoard(); // Revert on error
    }
  };

  const handleAddColumn = async (e) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    try {
      await createColumn(id, { title: newColTitle });
      setNewColTitle('');
      setShowAddCol(false);
      addToast('Column created successfully!');
      fetchBoard();
    } catch (err) {
      console.error('Failed to add column:', err);
      addToast('Failed to limit column', 'error');
    }
  };

  const handleAddTask = async (columnId) => {
    if (!newTask.title.trim()) return;
    try {
      await createTask(columnId, newTask);
      setNewTask({ title: '', description: '', priority: 'Medium' });
      setAddingTaskTo(null);
      addToast('Task added!');
      fetchBoard();
    } catch (err) {
      console.error('Failed to add task:', err);
      addToast('Failed to add task', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      if (selectedTask?.id === taskId) setSelectedTask(null);
      addToast('Task deleted');
      fetchBoard();
    } catch (err) {
      console.error('Failed to delete task:', err);
      addToast('Failed to delete task', 'error');
    }
  };

  const handleUpdateTask = async (taskId, updatedData) => {
    try {
      await updateTask(taskId, updatedData);
      setSelectedTask(null);
      addToast('Task updated successfully!');
      fetchBoard();
    } catch (err) {
      console.error('Failed to update task:', err);
      addToast('Failed to update task', 'error');
    }
  };

  const handleDeleteColumn = async (colId) => {
    if (!confirm('Delete this column and all its tasks?')) return;
    try {
      await deleteColumn(colId);
      addToast('Column deleted');
      fetchBoard();
    } catch (err) {
      console.error('Failed to delete column:', err);
      addToast('Failed to delete column', 'error');
    }
  };

  if (loading) return <div className="board-loading">Loading board...</div>;
  if (!board) return null;

  return (
    <div className="board-page">
      <div className="board-topbar">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="board-topbar-info">
          <h1>{board.title}</h1>
          {board.description && <p>{board.description}</p>}
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowAddCol(!showAddCol)}>
          + Column
        </button>
      </div>

      {showAddCol && (
        <form className="board-add-col animate-fade" onSubmit={handleAddColumn}>
          <input
            className="input"
            placeholder="Column title..."
            value={newColTitle}
            onChange={(e) => setNewColTitle(e.target.value)}
            autoFocus
          />
          <button className="btn btn-primary btn-sm" type="submit">Add</button>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => setShowAddCol(false)}>Cancel</button>
        </form>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="board-columns">
          {board.columns.map((col, colIdx) => (
            <div key={col.id} className="board-col animate-fade" style={{ animationDelay: `${colIdx * 0.08}s` }}>
              <div className="board-col-header">
                <div className="board-col-dot" style={{ background: COLUMN_COLORS[colIdx % COLUMN_COLORS.length] }} />
                <span className="board-col-title">{col.title}</span>
                <span className="board-col-count">{col.taskCards.length}</span>
                <button className="btn-icon board-col-del" onClick={() => handleDeleteColumn(col.id)} title="Delete column">✕</button>
              </div>

              <Droppable droppableId={`col-${col.id}`}>
                {(provided, snapshot) => (
                  <div
                    className={`board-col-body ${snapshot.isDraggingOver ? 'dragover' : ''}`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {col.taskCards.map((task, taskIdx) => (
                      <Draggable key={task.id} draggableId={`task-${task.id}`} index={taskIdx}>
                        {(provided, snapshot) => (
                          <div
                            className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => setSelectedTask(task)}
                          >
                            <div className="task-card-top">
                              <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                              <button 
                                className="btn-icon task-del" 
                                onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }}
                              >
                                ✕
                              </button>
                            </div>
                            <h4 className="task-title">{task.title}</h4>
                            {task.description && <p className="task-desc">{task.description}</p>}
                            {task.dueDate && (
                              <div className="task-due">📅 {new Date(task.dueDate).toLocaleDateString()}</div>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              {addingTaskTo === col.id ? (
                <div className="task-add-form animate-fade">
                  <input
                    className="input"
                    placeholder="Task title..."
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask(col.id)}
                  />
                  <input
                    className="input"
                    placeholder="Description (optional)"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  />
                  <div className="priority-selector">
                    {['Low', 'Medium', 'High'].map(p => (
                      <button
                        key={p}
                        type="button"
                        className={`priority-btn ${newTask.priority === p ? 'active' : ''}`}
                        data-priority={p}
                        onClick={() => setNewTask({ ...newTask, priority: p })}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="task-add-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleAddTask(col.id)}>Add Task</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setAddingTaskTo(null); setNewTask({ title: '', description: '', priority: 'Medium' }); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button className="board-col-add" onClick={() => setAddingTaskTo(col.id)}>
                  + Add Task
                </button>
              )}
            </div>
          ))}
        </div>
      </DragDropContext>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
          onSave={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
