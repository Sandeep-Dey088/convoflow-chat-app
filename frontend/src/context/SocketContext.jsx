import React, { createContext, useState, useEffect, useContext } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    let newSocket;

    if (user && user._id) {
      // Connect to Socket.IO backend, passing userId in handshake queries
      newSocket = io('http://localhost:5000', {
        query: {
          userId: user._id,
        },
      });

      setSocket(newSocket);

      // Listen for list of online users
      newSocket.on('onlineUsers', (users) => {
        setOnlineUsers(users);
      });

      // Cleanup on unmount or user change
      return () => {
        newSocket.close();
        setSocket(null);
      };
    } else {
      // If user logs out, disconnect current socket
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
