import React, { useState, useEffect, useRef } from 'react';
import { X, Shield, Send, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { createSecuritySession } from '../services/geminiService';
import { Chat, GenerateContentResponse } from '@google/genai';
import { ChatMessage } from '../types';

interface TransferModalProps {
  onClose: () => void;
  onComplete: (recipient: string, amount: number, approved: boolean, reason?: string) => void;
  currentBalance: number;
}

export const TransferModal: React.FC<TransferModalProps> = ({ onClose, onComplete, currentBalance }) => {
  const [step, setStep] = useState<'input' | 'security' | 'result'>('input');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [securityVerdict, setSecurityVerdict] = useState<{approved: boolean, reason: string} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleStartSecurityCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !amount) return;
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;
    if (numAmount > currentBalance) {
        alert("Insufficient funds");
        return;
    }

    setStep('security');
    setIsAiThinking(true);

    try {
      const chat = createSecuritySession(numAmount, recipient);
      setChatSession(chat);
      
      // Initial greeting from AI
      const response = await chat.sendMessage({ message: "Start security check." });
      
      if (response.text) {
        setMessages([{
            id: 'init',
            role: 'model',
            text: response.text
        }]);
      }
    } catch (error) {
        console.error("Failed to start AI session", error);
        setMessages([{
            id: 'err',
            role: 'system',
            text: "Security system unavailable. Please try again later."
        }]);
    } finally {
        setIsAiThinking(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !chatSession || isAiThinking) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsAiThinking(true);

    try {
      const result = await chatSession.sendMessage({ message: userMsg.text });
      
      // Check for function calls (Verdict)
      const functionCalls = result.functionCalls;
      
      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        
        if (call.name === 'approveTransaction') {
             const args = call.args as any;
             setSecurityVerdict({ approved: true, reason: args.analysis || "Transaction verified as safe." });
             setStep('result');
        } else if (call.name === 'rejectTransaction') {
             const args = call.args as any;
             setSecurityVerdict({ approved: false, reason: args.reason || "Potential scam detected." });
             setStep('result');
        }
        return; // End flow
      }

      // If no verdict, continue chat
      if (result.text) {
          setMessages(prev => [...prev, {
              id: Date.now().toString() + '_ai',
              role: 'model',
              text: result.text
          }]);
      }
    } catch (error) {
        console.error("AI Error", error);
    } finally {
        setIsAiThinking(false);
    }
  };

  const finalizeTransaction = () => {
     if (securityVerdict) {
         onComplete(recipient, parseFloat(amount), securityVerdict.approved, securityVerdict.reason);
     }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
          <div className="flex items-center gap-2">
            <Shield className={`w-5 h-5 ${step === 'security' ? 'text-blue-500 animate-pulse' : 'text-slate-400'}`} />
            <h2 className="font-semibold text-lg text-white">
                {step === 'input' && "New Transfer"}
                {step === 'security' && "Security Guardian"}
                {step === 'result' && "Transaction Status"}
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {step === 'input' && (
            <form onSubmit={handleStartSecurityCheck} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Recipient Address / Name</label>
                <input 
                  type="text" 
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="e.g. 0x123... or John Doe"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (USD)</label>
                <div className="relative">
                    <span className="absolute left-3 top-3 text-slate-500">$</span>
                    <input 
                    type="number" 
                    required
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 pl-8 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                </div>
                <p className="text-xs text-slate-500 mt-2 text-right">Balance: ${currentBalance.toLocaleString()}</p>
              </div>
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Security Check <Send className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'security' && (
            <div className="flex flex-col h-[400px]">
                <div className="bg-slate-800/50 rounded-lg p-3 mb-4 border border-blue-500/20">
                    <p className="text-xs text-blue-400 font-mono text-center">AEGIS SECURITY PROTOCOL ACTIVE</p>
                    <p className="text-xs text-slate-400 text-center mt-1">
                        Verifying transfer of <span className="text-white font-bold">${amount}</span> to <span className="text-white font-bold">{recipient}</span>.
                    </p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-hide">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isAiThinking && (
                        <div className="flex justify-start">
                             <div className="bg-slate-800 rounded-2xl p-3 rounded-bl-none border border-slate-700 flex gap-1 items-center">
                                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                             </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="mt-auto relative">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Answer honestly..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-full py-3 px-4 pr-12 text-white focus:ring-1 focus:ring-blue-500 outline-none"
                        autoFocus
                    />
                    <button 
                        type="submit" 
                        disabled={!inputValue.trim() || isAiThinking}
                        className="absolute right-2 top-2 p-1.5 bg-blue-600 rounded-full text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
          )}

          {step === 'result' && securityVerdict && (
             <div className="text-center py-8">
                 {securityVerdict.approved ? (
                     <div className="flex flex-col items-center">
                         <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle className="w-10 h-10 text-emerald-500" />
                         </div>
                         <h3 className="text-2xl font-bold text-white mb-2">Transfer Approved</h3>
                         <p className="text-slate-400 mb-8 max-w-xs mx-auto">{securityVerdict.reason}</p>
                         <button 
                            onClick={finalizeTransaction}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-lg transition-colors"
                         >
                            Confirm & Send
                         </button>
                     </div>
                 ) : (
                    <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                           <AlertTriangle className="w-10 h-10 text-red-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">Transfer Blocked</h3>
                        <p className="text-red-200 bg-red-900/20 p-4 rounded-lg border border-red-900/50 mb-8 max-w-sm mx-auto">
                            {securityVerdict.reason}
                        </p>
                        <button 
                           onClick={onClose}
                           className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg transition-colors"
                        >
                           Return to Dashboard
                        </button>
                    </div>
                 )}
             </div>
          )}
        </div>
      </div>
    </div>
  );
};