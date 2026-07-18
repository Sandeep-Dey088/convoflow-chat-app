import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';
import { ArrowLeft, MessageSquare } from 'lucide-react';

const ChatContainer = ({
  activeChat,
  setActiveChat,
  messages,
  peerTyping,
  onSendMessage,
}) => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const chatEndRef = useRef(null);

  // Extract recipient details
  const peer = activeChat.participants.find((p) => p._id !== user._id) || {};
  const isOnline = onlineUsers.includes(peer._id);

  // Auto-scroll to the bottom of the message thread
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, peerTyping]);

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-slate-950 relative">
      {/* Conversation Header */}
      <div className="px-6 py-4 bg-slate-900 border-b border-slate-800/80 flex items-center gap-3 shrink-0">
        {/* Back Button (Mobile only) */}
        <button
          onClick={() => setActiveChat(null)}
          className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative">
          <img
            src={peer.profilePicture}
            alt={peer.name}
            className="w-10 h-10 rounded-full bg-slate-800 object-cover border border-slate-700/50"
          />
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-teal-500 border-2 border-slate-900 rounded-full" />
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white leading-none mb-1">{peer.name}</h2>
          {peerTyping ? (
            <span className="text-[10px] text-indigo-400 font-medium animate-pulse">
              typing...
            </span>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          )}
        </div>
      </div>

      {/* Message List Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length > 0 ? (
          messages.map((msg) => (
            <MessageItem key={msg._id} message={msg} isMe={msg.sender === user._id} />
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-650 opacity-40">
            <MessageSquare className="w-12 h-12 mb-3" />
            <p className="text-sm font-medium">No messages yet.</p>
            <p className="text-xs mt-1">Send a message to start the conversation!</p>
          </div>
        )}

        {/* Typing indicator bubble */}
        {peerTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-850 border border-slate-850 rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Message Input Panel */}
      <MessageInput
        conversationId={activeChat._id}
        receiverId={peer._id}
        onSendMessage={onSendMessage}
      />
    </div>
  );
};

export default ChatContainer;
