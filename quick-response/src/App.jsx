import { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import TodoList from './components/TodoList';
import './styles/global.css';

function App() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="app-container">
      <div className="app-wrapper">
        {/* Header */}
        <header className="app-header">
          <h1 className="app-title">Quick Response</h1>
          <p className="app-subtitle">Chat App with Todo Management</p>
        </header>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <div className="tab-container">
            <button
              onClick={() => setActiveTab('chat')}
              className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('todos')}
              className={`tab-button ${activeTab === 'todos' ? 'active' : ''}`}
            >
              Todo List
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="content-area">
          {activeTab === 'chat' ? <ChatInterface /> : <TodoList />}
        </div>

        {/* Footer */}
        <footer className="app-footer">
          <p>Built with React, Redux Toolkit & CSS</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
