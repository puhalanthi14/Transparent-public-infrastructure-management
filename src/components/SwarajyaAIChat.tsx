/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  User,
  Cpu
} from "lucide-react";

export const SwarajyaAIChat: React.FC = () => {
  const { sendMessageToAssistant } = useApp() as any;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    {
      role: "model",
      content: "Namaste! I am Swarajya AI, your automated Public Integrity Guide. You can ask me anything about National Infrastructure Contracts, audit metrics, citizen grievance routing, or whistleblower privacy regulations. How can I assist your civic audit today?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const promptChips = [
    "🛡️ How is my whistleblower identity protected?",
    "📊 How does Swarajya AI route complaints?",
    "🛣️ Who handles Highways & detour safety?",
    "⚠️ Can AI detect fake duplicates?"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMessage = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue("");
    setIsTyping(true);

    try {
      // Hit server API proxy
      const response = await sendMessageToAssistant(updatedMessages);
      setMessages(prev => [...prev, { role: "model", content: response.content }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [
        ...prev,
        {
          role: "model",
          content: "I apologize, but Swarajya AI is experiencing some technical connection issues right now. Please try again in a moment."
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none">
      {/* Floating Action Trigger */}
      <motion.button
        id="ai-chat-bubble"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-12 rounded-full bg-blue-950 text-white flex items-center justify-center shadow-xl hover:bg-blue-900 transition-colors border border-blue-800 cursor-pointer"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X size={20} />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              className="relative"
            >
              <MessageSquare size={20} />
              <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 bg-rose-500 rounded-full border-2 border-blue-950 flex items-center justify-center">
                <span className="h-1.5 w-1.5 bg-white rounded-full animate-ping" />
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Slideout Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="ai-chat-drawer"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-16 right-0 w-[350px] sm:w-[380px] h-[520px] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden text-xs"
          >
            {/* Header */}
            <div className="bg-blue-950 p-4 text-white flex justify-between items-center border-b border-blue-900">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-900/60 rounded-lg">
                  <Sparkles size={16} className="text-amber-400" />
                </div>
                <div>
                  <h4 className="font-bold tracking-tight">Swarajya AI Audit Core</h4>
                  <p className="text-[9px] text-blue-300 font-mono">Government of India Neural Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-500/20 text-emerald-300 font-mono uppercase tracking-wider font-bold">
                  Secure Socket
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-blue-300 hover:text-white transition-colors"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Message Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50"
            >
              {messages.map((msg, index) => {
                const isModel = msg.role === "model";
                return (
                  <div
                    key={index}
                    className={`flex gap-2.5 items-start ${isModel ? "" : "flex-row-reverse"}`}
                  >
                    <div className={`p-1.5 rounded-lg ${isModel ? "bg-blue-100 text-blue-950" : "bg-slate-200 text-slate-800"}`}>
                      {isModel ? <Cpu size={14} /> : <User size={14} />}
                    </div>
                    <div
                      className={`p-3 rounded-2xl max-w-[75%] leading-relaxed shadow-sm ${
                        isModel
                          ? "bg-white text-slate-800 border border-slate-200/60 rounded-tl-none text-left"
                          : "bg-blue-950 text-white rounded-tr-none text-left"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex gap-2.5 items-start">
                  <div className="p-1.5 rounded-lg bg-blue-100 text-blue-950">
                    <Cpu size={14} />
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-2xl rounded-tl-none flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Prompt Chips */}
            <div className="p-2 bg-slate-50 border-t border-slate-100/80 flex flex-wrap gap-1.5 justify-center">
              {promptChips.map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(chip.slice(2).trim())}
                  className="px-2.5 py-1 bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-950 font-semibold border border-slate-200 rounded-full text-[9px] transition-all cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Message input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputValue);
              }}
              className="p-3 bg-white border-t border-slate-100 flex gap-2 items-center"
            >
              <input
                type="text"
                placeholder="Ask Swarajya AI about audit rules or projects..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="p-2 bg-blue-950 hover:bg-blue-900 text-white rounded-xl shadow transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
