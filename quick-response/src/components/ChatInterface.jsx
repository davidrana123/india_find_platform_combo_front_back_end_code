import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { sendMessage, deleteMessage } from '../store/messagesSlice';

const ChatInterface = () => {
  const [messageText, setMessageText] = useState('');
  const messages = useSelector((state) => state.messages.messages);
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim()) {
      dispatch(sendMessage(messageText.trim()));
      setMessageText('');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg flex flex-col h-[600px]">
      {/* Chat Header */}
      <div className="bg-blue-500 text-white px-6 py-4 rounded-t-lg">
        <h2 className="text-2xl font-bold">Quick Response Chat</h2>
        <p className="text-sm text-blue-100">Send and manage messages</p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            <p className="text-lg">No messages yet</p>
            <p className="text-sm">Start a conversation below!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-blue-600">{message.sender}</span>
                    <span className="text-xs text-gray-500">{formatTime(message.timestamp)}</span>
                  </div>
                  <p className="text-gray-800">{message.text}</p>
                </div>
                <button
                  onClick={() => dispatch(deleteMessage(message.id))}
                  className="ml-4 px-2 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                  title="Delete message"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-white rounded-b-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {messages.length} message{messages.length !== 1 ? 's' : ''} in chat
        </p>
      </form>
    </div>
  );
};

export default ChatInterface;
