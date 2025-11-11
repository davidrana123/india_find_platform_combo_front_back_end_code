import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addTodo, deleteTodo, toggleTodo, updateTodo, setEditingId } from '../store/todosSlice';
import './TodoList.css';

const TodoList = () => {
  const [newTodo, setNewTodo] = useState('');
  const [editText, setEditText] = useState('');
  const { items, editingId } = useSelector((state) => state.todos);
  const dispatch = useDispatch();

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (newTodo.trim()) {
      dispatch(addTodo(newTodo.trim()));
      setNewTodo('');
    }
  };

  const handleStartEdit = (todo) => {
    dispatch(setEditingId(todo.id));
    setEditText(todo.text);
  };

  const handleUpdateTodo = (id) => {
    if (editText.trim()) {
      dispatch(updateTodo({ id, text: editText.trim() }));
      setEditText('');
    }
  };

  const handleCancelEdit = () => {
    dispatch(setEditingId(null));
    setEditText('');
  };

  return (
    <div className="todo-container">
      <h2 className="todo-title">Todo List</h2>
      
      {/* Add Todo Form */}
      <form onSubmit={handleAddTodo} className="todo-add-form">
        <div className="todo-form-wrapper">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new todo..."
            className="todo-input-field"
          />
          <button type="submit" className="btn btn-primary todo-add-btn">
            Add
          </button>
        </div>
      </form>

      {/* Todo List */}
      <div className="todo-list">
        {items.length === 0 ? (
          <p className="todo-empty">No todos yet. Add one above!</p>
        ) : (
          items.map((todo) => (
            <div key={todo.id} className="todo-item">
              {editingId === todo.id ? (
                <>
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="todo-edit-input"
                    autoFocus
                  />
                  <button
                    onClick={() => handleUpdateTodo(todo.id)}
                    className="btn btn-success todo-save-btn"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="btn btn-secondary todo-cancel-btn"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => dispatch(toggleTodo(todo.id))}
                    className="todo-checkbox"
                  />
                  <span className={`todo-text ${todo.completed ? 'completed' : ''}`}>
                    {todo.text}
                  </span>
                  <button
                    onClick={() => handleStartEdit(todo)}
                    className="btn btn-warning todo-edit-btn"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => dispatch(deleteTodo(todo.id))}
                    className="btn btn-danger todo-delete-btn"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Stats */}
      {items.length > 0 && (
        <div className="todo-stats">
          <span className="todo-stat-item">Total: {items.length}</span>
          <span className="todo-stat-item">Completed: {items.filter(t => t.completed).length}</span>
          <span className="todo-stat-item">Pending: {items.filter(t => !t.completed).length}</span>
        </div>
      )}
    </div>
  );
};

export default TodoList;
