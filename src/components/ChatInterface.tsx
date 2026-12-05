import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Image as ImageIcon, ShieldAlert, Save } from 'lucide-react';
import { ChatMessage } from '../types';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'motion/react';

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: '1',
    role: 'assistant',
    content: "Hello, I am D-vey. I can assist you with patient symptoms according to the CHPRBN National Standing Orders. What are the patient's symptoms?",
    timestamp: new Date().toISOString()
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedStatus, setSavedStatus] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSaveConversation = async () => {
    if (messages.length <= 1) return;
    setSaving(true);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages })
      });
      if (res.ok) {
        setSavedStatus(true);
        setTimeout(() => setSavedStatus(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (data.error) {
           throw new Error(data.error);
        }
        throw new Error('An error occurred.');
      }
      
      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: data.reply || 'Sorry, I encountered an error.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: uuidv4(),
        role: 'assistant',
        content: err.message || 'Network error. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-primary/10 flex justify-end items-center bg-white/50 backdrop-blur-sm shrink-0">
        <button
          onClick={handleSaveConversation}
          disabled={messages.length <= 1 || saving || savedStatus}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
            savedStatus 
              ? "bg-success/10 text-success border-success/20" 
              : "bg-white text-primary hover:bg-primary hover:text-white border-primary/20 shadow-sm",
            (messages.length <= 1 || saving) && "opacity-50 cursor-not-allowed"
          )}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {savedStatus ? "Saved to Records" : "Save Conversation"}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                "flex gap-4 max-w-[90%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              {msg.role === 'assistant' && (
                <div className="w-10 h-10 bg-white border-2 border-primary rounded-full flex items-center justify-center shrink-0 shadow-sm text-primary font-bold text-xs">
                  DV
                </div>
              )}
              
              <div className={clsx(
                "p-4 md:p-6 rounded-2xl shadow-sm",
                msg.role === 'user' 
                  ? "bg-primary text-white rounded-tr-none shadow-lg" 
                  : "bg-white text-dark border border-primary/10 rounded-tl-none"
              )}>
                {msg.role === 'assistant' && (
                  <h3 className="text-primary font-bold text-lg mb-3 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5" />
                    Analysis
                  </h3>
                )}
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:font-semibold prose-a:text-primary prose-img:rounded-xl">
                    <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
                  </div>
                ) : (
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                )}
                <div className={clsx(
                  "text-[10px] mt-2 opacity-60",
                  msg.role === 'user' ? "text-right" : "text-left"
                )}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-4 max-w-[90%]"
            >
              <div className="w-10 h-10 bg-white border-2 border-primary rounded-full flex items-center justify-center shrink-0 shadow-sm text-primary font-bold text-xs">
                DV
              </div>
              <div className="p-6 rounded-2xl bg-white border border-primary/10 rounded-tl-none flex items-center gap-3 text-dark/50 shadow-sm">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">Analyzing protocols...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 md:p-6 bg-white/80 backdrop-blur-sm border-t border-primary/10 shrink-0">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3">
          <div className="flex-1 bg-[#F8FAFC] border border-primary/20 rounded-3xl min-h-[56px] px-6 flex items-center shadow-inner relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Talk to D-vey about patient status..."
              className="w-full max-h-32 min-h-[56px] bg-transparent border-none focus:ring-0 resize-none py-4 text-sm font-medium outline-none"
              rows={1}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shrink-0 transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100 self-end"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
