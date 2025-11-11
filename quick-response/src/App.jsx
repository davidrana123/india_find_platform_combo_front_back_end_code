import { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import TodoList from './components/TodoList';

function App() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Quick Response</h1>
          <p className="text-gray-600">Chat App with Todo Management</p>
        </header>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg shadow-md p-1 inline-flex">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === 'chat'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-blue-500'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('todos')}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === 'todos'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-blue-500'
              }`}
            >
              Todo List
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'chat' ? <ChatInterface /> : <TodoList />}
        </div>

        {/* Footer */}
        <footer className="text-center mt-8 text-gray-600">
          <p className="text-sm">Built with React, Redux Toolkit & Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
