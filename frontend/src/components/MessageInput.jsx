import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const MessageInput = ({ conversationId, receiverId, onSendMessage }) => {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  
  const { socket } = useSocket();
  const { user } = useAuth();

  // Clean up typing timeout on unmount or conversation change
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [conversationId]);

  const handleInputChange = (e) => {
    setText(e.target.value);

    if (!socket) return;

    // Send typing socket event if not already marked typing
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', {
        conversationId,
        senderId: user._id,
      });
    }

    // Reset stop typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', {
        conversationId,
        senderId: user._id,
      });
      setIsTyping(false);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    // Stop typing timeout immediately
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (socket) {
      socket.emit('stopTyping', {
        conversationId,
        senderId: user._id,
      });
    }
    setIsTyping(false);

    // Call message handler callback
    onSendMessage(text);
    setText('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 border-t border-slate-800 bg-slate-900 flex items-center gap-3 shrink-0"
    >
      <input
        type="text"
        value={text}
        onChange={handleInputChange}
        placeholder="Type a message..."
        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="p-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 disabled:opacity-50 transition-all cursor-pointer"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
};

export default MessageInput;
