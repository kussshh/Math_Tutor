
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import { Message } from '../types.ts';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[90%] md:max-w-[80%] rounded-2xl p-4 shadow-sm ${
        isUser 
          ? 'bg-indigo-600 text-white rounded-tr-none' 
          : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
      }`}>
        {!isUser && (
          <div className="flex items-center mb-3">
            <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center mr-2">
              <span className="text-emerald-700 text-[10px] font-bold">S</span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em]">Socrates</span>
          </div>
        )}
        
        {message.image && (
          <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img src={message.image} alt="Problem" className="w-full object-contain max-h-80" />
          </div>
        )}

        <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert text-indigo-50' : 'text-slate-700'}`}>
          <ReactMarkdown 
            remarkPlugins={[remarkMath, remarkGfm]} 
            rehypePlugins={[rehypeKatex]}
            components={{
              p: ({ children }) => <p className="mb-4 last:mb-0 leading-relaxed">{children}</p>,
              strong: ({ children }) => <strong className="font-bold text-current">{children}</strong>
            }}
          >
            {message.text}
          </ReactMarkdown>
        </div>

        {message.isThinking && (
          <div className="flex space-x-1.5 mt-4 items-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest mr-2 font-medium">Contemplating</span>
            <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></div>
            <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
