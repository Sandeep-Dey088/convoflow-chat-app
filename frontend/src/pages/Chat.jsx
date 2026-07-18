import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ChatContainer from '../components/ChatContainer';
import { MessageSquarePlus } from 'lucide-react';

const Chat = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [activeChat, setActiveChat] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [peerTyping, setPeerTyping] = useState(false);

  // Set browser tab title dynamically
  useEffect(() => {
    document.title = 'ConvoFlow – Real-Time Chat Application';
  }, []);

  // Fetch messages when activeChat changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeChat) return;

      try {
        const res = await api.get(`/messages/${activeChat._id}`);
        const chatMessages = res.data;
        setMessages(chatMessages);

        // Mark any unread messages from the peer as seen
        const unreadMsgIds = chatMessages
          .filter((m) => m.sender !== user._id && !m.seen)
          .map((m) => m._id);

        if (unreadMsgIds.length > 0 && socket) {
          const peer = activeChat.participants.find((p) => p._id !== user._id) || {};
          socket.emit('messageSeen', {
            conversationId: activeChat._id,
            messageIds: unreadMsgIds,
            senderId: peer._id,
          });

          // Locally update seen status
          setMessages((prev) =>
            prev.map((m) => (unreadMsgIds.includes(m._id) ? { ...m, seen: true } : m))
          );
        }
      } catch (err) {
        console.error('Failed to load message history:', err.message);
      }
    };

    fetchMessages();
    setPeerTyping(false); // Reset typing indicator on chat switch

    // Join the room for real-time socket events
    if (activeChat && socket) {
      socket.emit('joinConversation', activeChat._id);
    }
  }, [activeChat, socket, user._id]);

  // Central Socket.IO message and receipt event listeners
  useEffect(() => {
    if (!socket) return;

    // Handle receiving messages
    const handleReceiveMessage = (message) => {
      // 1. If it belongs to active chat, append message locally
      if (activeChat && message.conversationId === activeChat._id) {
        setMessages((prev) => {
          // Avoid duplicate appends (since socket emits to both room and private ID)
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });

        // Emit read receipt back to the sender
        socket.emit('messageSeen', {
          conversationId: activeChat._id,
          messageIds: [message._id],
          senderId: message.sender,
        });
      }

      // 2. Update and re-sort conversations list
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c._id === message.conversationId) {
            return {
              ...c,
              lastMessage: message,
              updatedAt: new Date().toISOString(), // touch timestamp for sorting
            };
          }
          return c;
        });

        // Check if conversation exists in sidebar list, if not we will fetch it
        const exists = prev.some((c) => c._id === message.conversationId);
        if (!exists) {
          // Refresh list from server to get new conversations
          api.get('/conversations').then((res) => setConversations(res.data));
          return prev;
        }

        // Sort descending by latest activity
        return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      });
    };

    // Handle receipt confirmations
    const handleMessageSeen = ({ conversationId, messageIds }) => {
      if (activeChat && conversationId === activeChat._id) {
        setMessages((prev) =>
          prev.map((m) => (messageIds.includes(m._id) ? { ...m, seen: true } : m))
        );
      }

      // Sync latest message status in conversation list
      setConversations((prev) =>
        prev.map((c) => {
          if (c._id === conversationId && c.lastMessage && messageIds.includes(c.lastMessage._id)) {
            return {
              ...c,
              lastMessage: { ...c.lastMessage, seen: true },
            };
          }
          return c;
        })
      );
    };

    // Handle typing indicator triggers
    const handleTyping = ({ conversationId, senderId }) => {
      if (activeChat && conversationId === activeChat._id && senderId !== user._id) {
        setPeerTyping(true);
      }
    };

    const handleStopTyping = ({ conversationId, senderId }) => {
      if (activeChat && conversationId === activeChat._id && senderId !== user._id) {
        setPeerTyping(false);
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('messageSeen', handleMessageSeen);
    socket.on('typing', handleTyping);
    socket.on('stopTyping', handleStopTyping);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('messageSeen', handleMessageSeen);
      socket.off('typing', handleTyping);
      socket.off('stopTyping', handleStopTyping);
    };
  }, [socket, activeChat, user._id]);

  // Send message action
  const handleSendMessage = async (text) => {
    if (!activeChat) return;

    const peer = activeChat.participants.find((p) => p._id !== user._id) || {};

    try {
      const res = await api.post('/messages', {
        conversationId: activeChat._id,
        receiverId: peer._id,
        text,
      });

      const newMessage = res.data;
      setMessages((prev) => [...prev, newMessage]);

      // Emit new message via Socket.io
      if (socket) {
        socket.emit('sendMessage', newMessage);
      }

      // Update and re-sort conversations sidebar
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c._id === activeChat._id) {
            return {
              ...c,
              lastMessage: newMessage,
              updatedAt: newMessage.createdAt,
            };
          }
          return c;
        });

        return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      });
    } catch (err) {
      console.error('Failed to publish message:', err.message);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 font-sans overflow-hidden">
      <Navbar />

      <div className="flex-1 flex overflow-hidden relative min-h-0">
        {/* Responsive layout: Hide sidebar on mobile if chat is active */}
        <div className={`w-full md:w-auto h-full flex shrink-0 min-h-0 ${activeChat ? 'hidden md:block' : 'block'}`}>
          <Sidebar
            activeChat={activeChat}
            setActiveChat={setActiveChat}
            conversations={conversations}
            setConversations={setConversations}
          />
        </div>

        {/* Chat Window Panel */}
        {activeChat ? (
          <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0">
            <ChatContainer
              activeChat={activeChat}
              setActiveChat={setActiveChat}
              messages={messages}
              peerTyping={peerTyping}
              onSendMessage={handleSendMessage}
            />
          </div>
        ) : (
          /* Empty Chat State Placeholder */
          <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-slate-950 p-8 text-center relative overflow-hidden select-none">
            {/* Ambient decorative background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-650/5 rounded-full blur-3xl pointer-events-none" />

            <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mb-4 shadow-xl relative z-10">
              <MessageSquarePlus className="w-8 h-8 animate-pulse text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1 relative z-10">No chat selected</h3>
            <p className="text-slate-500 text-sm max-w-xs relative z-10 leading-relaxed">
              Select a conversation to start chatting or search for registered portfolio users.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
