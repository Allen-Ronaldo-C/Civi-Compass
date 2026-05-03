import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useT } from '../hooks/useT';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { getGeminiResponse } from '../services/gemini';
import { motion, AnimatePresence } from 'framer-motion';

const AIChat: React.FC = () => {
  const { userData, eligibilityStatus, isHighContrast } = useUser();
  const { t } = useT();
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string}[]>([
    { role: 'assistant', content: "Hello! I'm your Election Guardian. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage = text.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    const context = `User is ${userData.age} years old, located in ${userData.location}, voter ID status is ${userData.voterIdStatus}. Current eligibility: ${eligibilityStatus}.`;
    const aiResponse = await getGeminiResponse(userMessage, context);

    setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    setIsLoading(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  };

  useEffect(() => {
    const handleTrigger = (e: any) => {
      sendMessage(e.detail);
    };

    window.addEventListener('trigger-ai-chat', handleTrigger);
    return () => window.removeEventListener('trigger-ai-chat', handleTrigger);
  }, [userData, eligibilityStatus]); // Re-bind when context changes


  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ai-chat"
    >
      <div className="ai-chat-header">
        <div className="ai-chat-title-wrap">
          <div className="ai-chat-icon">
            <Bot size={20} />
          </div>
          <h2 className="ai-chat-title">{t('ai_assistant')}</h2>
        </div>
        <div className="ai-chat-badge">
          <Sparkles size={12} /> Gemini AI
        </div>
      </div>

      <div className="ai-chat-messages">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`ai-msg-row ${msg.role === 'user' ? 'ai-msg-row--user' : 'ai-msg-row--assistant'}`}
            >
              <div className={`ai-msg-avatar ${msg.role === 'user' ? 'ai-msg-avatar--user' : 'ai-msg-avatar--assistant'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`ai-msg-bubble ${msg.role === 'user' ? 'ai-msg-bubble--user' : 'ai-msg-bubble--assistant'}`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="ai-msg-row ai-msg-row--assistant"
          >
            <div className="ai-msg-avatar ai-msg-avatar--assistant">
              <Bot size={16} />
            </div>
            <div className="ai-loading-bubble">
              <motion.div className="ai-loading-dot" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
              <motion.div className="ai-loading-dot" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
              <motion.div className="ai-loading-dot" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
            </div>
          </motion.div>
        )}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSend} className="ai-chat-input-wrap">
        <div className="ai-chat-input-row">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your voting process..."
            className={`ai-chat-input ${isHighContrast ? 'ai-chat-input--contrast' : ''}`}
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="ai-send-btn"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </form>
    </motion.section>
  );
};

export default AIChat;
