import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { formatMessageTime } from '../utils/date';

const MessageItem = ({ message, isMe }) => {
  return (
    <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[75%] md:max-w-[65%] rounded-2xl px-4 py-2.5 shadow-md relative group transition-all ${
          isMe
            ? 'bg-indigo-600 text-white rounded-tr-none'
            : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/30'
        }`}
      >
        {/* Message Content */}
        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed pr-2">
          {message.text}
        </p>

        {/* Info row: Timestamp + Seen Receipt */}
        <div className="flex items-center justify-end gap-1.5 mt-1 opacity-70 text-[9px] select-none">
          <span>{formatMessageTime(message.createdAt)}</span>
          {isMe && (
            <span className="shrink-0">
              {message.seen ? (
                <CheckCheck className="w-3.5 h-3.5 text-indigo-350" title="Read" />
              ) : (
                <Check className="w-3.5 h-3.5 text-slate-400" title="Sent" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
