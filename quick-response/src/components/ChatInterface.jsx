import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { sendMessage, deleteMessage } from '../store/messagesSlice';
import './ChatInterface.css';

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
    <div className="chat-container">
      {/* Chat Header */}
      <div className="chat-header">
        <h2 className="chat-title">Quick Response Chat</h2>
        <p className="chat-subtitle">Send and manage messages</p>
      </div>

      {/* Messages Area */}
      <div className="messages-area">
        {messages.length === 0 ? (
          <div className="empty-messages">
            <p className="empty-messages-title">No messages yet</p>
            <p className="empty-messages-text">Start a conversation below!</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message) => (
              <div key={message.id} className="message-card">
                <div className="message-header">
                  <div className="message-info">
                    <span className="message-sender">{message.sender}</span>
                    <span className="message-time">{formatTime(message.timestamp)}</span>
                  </div>
                  <button
                    onClick={() => dispatch(deleteMessage(message.id))}
                    className="btn btn-danger message-delete-btn"
                    title="Delete message"
                  >
                    Delete
                  </button>
                </div>
                <p className="message-text">{message.text}</p>
              </div>
            ))}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="message-input-form">
        <div className="message-input-wrapper">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type your message..."
            className="message-input-field"
          />
          <button type="submit" className="btn btn-primary message-send-btn">
            Send
          </button>
        </div>
        <p className="message-count">
          {messages.length} message{messages.length !== 1 ? 's' : ''} in chat
        </p>
      </form>
    </div>
  );
};

export default ChatInterface;
