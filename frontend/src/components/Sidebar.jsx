import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import { Search, UserPlus, MessageSquare, RefreshCw } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import { formatMessageTime } from '../utils/date';

const Sidebar = ({ activeChat, setActiveChat, conversations, setConversations }) => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);

  // Fetch active conversations
  const fetchConversations = async () => {
    try {
      const res = await api.get('/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err.message);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Search users when query changes
  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setSearching(true);
      try {
        const res = await api.get(`/users?search=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error('Search failed:', err.message);
      } finally {
        setSearching(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      searchUsers();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Handle clicking a search result user
  const handleSelectUser = async (targetUserId) => {
    try {
      const res = await api.post('/conversations', { userId: targetUserId });
      const conversation = res.data;

      // Update conversations list if it doesn't already exist in state
      if (!conversations.some((c) => c._id === conversation._id)) {
        setConversations((prev) => [conversation, ...prev]);
      }

      setActiveChat(conversation);
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      console.error('Failed to start conversation:', err.message);
    }
  };

  // Helper to extract the peer user object
  const getPeer = (conversation) => {
    return conversation.participants.find((p) => p._id !== user._id) || {};
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-slate-900 border-r border-slate-800/80 flex flex-col h-full shrink-0">
      {/* Search Input Bar */}
      <div className="p-4 border-b border-slate-800/60 shrink-0">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users to chat..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
        </div>
      </div>

      {/* Main sidebar body list */}
      <div className="flex-1 overflow-y-auto">
        {searchQuery.trim() ? (
          /* User Search Results List */
          <div className="p-2 space-y-1">
            <h3 className="px-3 py-2 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
              Search Results
            </h3>
            {searching ? (
              <div className="py-6">
                <LoadingSpinner size="sm" />
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((searchUser) => {
                const isOnline = onlineUsers.includes(searchUser._id);
                return (
                  <button
                    key={searchUser._id}
                    onClick={() => handleSelectUser(searchUser._id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-850 text-left transition-all cursor-pointer border border-transparent hover:border-slate-800/40"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={searchUser.profilePicture}
                        alt={searchUser.name}
                        className="w-10 h-10 rounded-full bg-slate-800 object-cover"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-teal-500 border-2 border-slate-900 rounded-full animate-pulse" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {searchUser.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{searchUser.email}</div>
                    </div>
                    <UserPlus className="w-4 h-4 text-slate-500" />
                  </button>
                );
              })
            ) : (
              <div className="text-center py-8 text-slate-500 text-sm">
                No users found matching "{searchQuery}"
              </div>
            )}
          </div>
        ) : (
          /* Active Conversations List */
          <div className="p-2 space-y-1">
            <div className="flex items-center justify-between px-3 py-2">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Recent Chats
              </h3>
              <button
                onClick={fetchConversations}
                title="Refresh List"
                className="text-slate-500 hover:text-slate-350 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>

            {loadingConvs ? (
              <div className="py-12">
                <LoadingSpinner size="sm" />
              </div>
            ) : conversations.length > 0 ? (
              conversations.map((conv) => {
                const peer = getPeer(conv);
                const isOnline = onlineUsers.includes(peer._id);
                const isSelected = activeChat?._id === conv._id;

                // Determine unread messages formatting
                const hasLastMsg = conv.lastMessage;
                const isSenderMe = hasLastMsg?.sender === user._id;
                const isUnread = hasLastMsg && !isSenderMe && !hasLastMsg.seen;

                return (
                  <button
                    key={conv._id}
                    onClick={() => setActiveChat(conv)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'bg-indigo-650 border border-indigo-500/30 text-white shadow-lg shadow-indigo-600/10'
                        : 'hover:bg-slate-850/60 border border-transparent hover:border-slate-800/40 text-slate-300'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={peer.profilePicture}
                        alt={peer.name}
                        className="w-10 h-10 rounded-full bg-slate-800 object-cover border border-slate-700/50"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-teal-500 border-2 border-slate-900 rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between mb-0.5">
                        <span className="text-sm font-semibold text-white truncate pr-2">
                          {peer.name}
                        </span>
                        {hasLastMsg && (
                          <span className={`text-[10px] shrink-0 ${
                            isSelected ? 'text-indigo-200' : isUnread ? 'text-indigo-400 font-bold' : 'text-slate-500'
                          }`}>
                            {formatMessageTime(hasLastMsg.createdAt)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <p className={`text-xs truncate pr-4 ${
                          isSelected
                            ? 'text-indigo-150'
                            : isUnread
                            ? 'text-slate-100 font-bold'
                            : 'text-slate-500'
                        }`}>
                          {hasLastMsg ? (
                            <>
                              {isSenderMe && <span className="opacity-80">You: </span>}
                              {hasLastMsg.text}
                            </>
                          ) : (
                            <span className="italic text-slate-600">No messages yet</span>
                          )}
                        </p>
                        
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 shadow-md shadow-indigo-500/50" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center py-16 px-4">
                <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2 opacity-50" />
                <p className="text-slate-500 text-sm">No conversations yet.</p>
                <p className="text-slate-600 text-xs mt-1">Search for a user to start chatting!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
