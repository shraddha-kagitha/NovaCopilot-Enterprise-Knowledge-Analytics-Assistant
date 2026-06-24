import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, FileText, Database, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'RAG' | 'SQL';
  sources?: string[];
  sql?: string;
  rows?: any[];
  error?: string;
}

const API_BASE_URL = 'http://localhost:8000';

const renderSqlResult = (rows: any[]) => {
  if (!rows || rows.length === 0) {
    return <div style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>No rows returned.</div>;
  }

  const firstRow = rows[0];
  const isObject = firstRow !== null && typeof firstRow === 'object' && !Array.isArray(firstRow);

  let headers: string[] = [];
  if (isObject) {
    headers = Object.keys(firstRow);
  } else if (Array.isArray(firstRow)) {
    headers = firstRow.map((_, i) => `Column ${i + 1}`);
  } else {
    headers = ['Value'];
  }

  return (
    <div style={{ overflowX: 'auto', marginTop: '8px', border: '1px solid var(--border)', borderRadius: '8px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
            {headers.map((h, i) => (
              <th key={i} style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontWeight: '600' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => {
            let cells: any[] = [];
            if (isObject) {
              cells = headers.map(h => row[h]);
            } else if (Array.isArray(row)) {
              cells = row;
            } else {
              cells = [row];
            }

            return (
              <tr key={rowIndex} style={{ borderBottom: rowIndex < rows.length - 1 ? '1px solid rgba(255,255,255,0.02)' : 'none' }}>
                {cells.map((cell, cellIndex) => (
                  <td key={cellIndex} style={{ padding: '10px 12px', color: 'var(--text-primary)' }}>
                    {cell === null ? 'NULL' : (typeof cell === 'object' ? JSON.stringify(cell) : String(cell))}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isChatActive, setIsChatActive] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const suggestionChips = [
    "Annual Leave Policy",
    "Password Complexity Rules",
    "Engineering Guidelines",
    "Project Escalation Matrix",
    "Employees in Engineering",
    "Critical Ticket Count",
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsChatActive(true);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: text }),
      });

      if (!response.ok) {
        throw new Error('Failed to communicate with NovaCopilot backend.');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.route === 'RAG' ? data.answer : '',
        type: data.route,
        sources: data.sources || [],
        sql: data.sql,
        rows: data.rows,
        error: data.error,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Backend service is currently unavailable or returned an error. Please try again.',
        error: err.message,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={styles.container}>
      <AnimatePresence mode="wait">
        {!isChatActive ? (
          <motion.div 
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.heroSection}
          >
            <div className="glow-mesh">
              <div className="glow-circle glow-1"></div>
              <div className="glow-circle glow-2"></div>
            </div>

            <div style={styles.heroContent}>
              <h1 style={styles.headline}>NovaCopilot</h1>
              <p style={styles.subheadline}>Enterprise Knowledge & Analytics Assistant</p>
              <p style={styles.description}>
                Search policies, query enterprise databases, and generate insights using AI.
              </p>

              <div style={styles.inputContainer}>
                <input
                  type="text"
                  placeholder="Ask a question about your enterprise data..."
                  style={styles.mainInput}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                />
                <button 
                  style={styles.sendButton}
                  onClick={() => handleSendMessage(inputValue)}
                >
                  <Send size={20} />
                </button>
              </div>

              <div style={styles.chipContainer}>
                {suggestionChips.map((chip, i) => (
                  <button 
                    key={i} 
                    style={styles.chip}
                    onClick={() => handleSendMessage(chip)}
                  >
                    <span>{chip}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={styles.chatWrapper}
          >
            <div style={styles.messagesList}>
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    style={{
                      ...styles.messageRow,
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    {msg.role === 'assistant' && (
                      <div style={styles.avatarBot}><Sparkles size={18} /></div>
                    )}
                    
                    <div style={{
                      ...styles.messageBubble,
                      ...(msg.role === 'user' ? styles.userBubble : styles.assistantBubble),
                    }}>
                      {msg.role === 'assistant' && msg.type && (
                        <div style={styles.routeHeader}>
                          {msg.type === 'RAG' ? <FileText size={12} /> : <Database size={12} />}
                          <span>Route: {msg.type}</span>
                        </div>
                      )}
                      
                      {msg.content && <div style={styles.messageContent}>{msg.content}</div>}

                      {msg.error && (
                        <div style={{ ...styles.messageContent, color: '#ef4444' }}>
                          <strong>Error:</strong> {msg.error}
                        </div>
                      )}
                      
                      {msg.type === 'SQL' && msg.sql && (
                        <div style={{ marginTop: msg.content ? '12px' : '0px' }}>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '4px' }}>Generated SQL:</div>
                          <pre style={{
                            background: 'rgba(0, 0, 0, 0.3)',
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            fontFamily: 'monospace',
                            fontSize: '13px',
                            color: '#a5b4fc',
                            overflowX: 'auto',
                            margin: 0
                          }}>
                            {msg.sql}
                          </pre>
                        </div>
                      )}

                      {msg.type === 'SQL' && msg.rows && (
                        <div style={{ marginTop: '16px' }}>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '4px' }}>Query Result:</div>
                          {renderSqlResult(msg.rows)}
                        </div>
                      )}
                      
                      {msg.sources && msg.sources.length > 0 && (
                        <div style={styles.sourcesRow}>
                          <span style={styles.sourcesLabel}>Sources:</span>
                          {msg.sources.map((source, idx) => (
                            <button 
                              key={idx} 
                              style={styles.sourcePill} 
                              className="source-pill"
                              onClick={() => window.open(`${API_BASE_URL}/documents/${source}`, '_blank')}
                            >
                              <FileText size={10} />
                              <span>{source}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {msg.role === 'user' && (
                      <div style={styles.avatarUser}><User size={18} /></div>
                    )}
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.messageRow}>
                    <div style={styles.avatarBot}><Sparkles size={18} /></div>
                    <div style={{...styles.messageBubble, ...styles.assistantBubble}}>
                      <div className="typing-dots">
                        <span></span><span></span><span></span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} style={{ height: '20px' }} />
            </div>

            <div style={styles.chatInputWrapper}>
              <div style={styles.chatInputContainer}>
                <input
                  type="text"
                  placeholder="Ask a follow-up..."
                  style={styles.chatInput}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                />
                <button 
                  style={styles.chatSendButton}
                  onClick={() => handleSendMessage(inputValue)}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        .typing-dots { display: flex; gap: 4px; padding: 4px 0; }
        .typing-dots span { width: 6px; height: 6px; background: var(--text-secondary); border-radius: 50%; animation: dots 1.4s infinite; }
        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes dots { 0%, 80%, 100% { opacity: 0; } 40% { opacity: 1; } }
        
        .source-pill { transition: all 0.2s ease; cursor: pointer; }
        .source-pill:hover { background: rgba(79, 70, 229, 0.2); border-color: var(--primary); transform: translateY(-1px); }
      `}</style>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  heroSection: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 20px',
  },
  heroContent: {
    maxWidth: '800px',
    width: '100%',
    zIndex: 1,
  },
  headline: {
    fontSize: '64px',
    fontWeight: '800',
    marginBottom: '8px',
    background: 'linear-gradient(135deg, #FFF 0%, #94A3B8 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subheadline: {
    fontSize: '24px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '16px',
    opacity: 0.9,
  },
  description: {
    fontSize: '18px',
    color: 'var(--text-secondary)',
    marginBottom: '48px',
    lineHeight: '1.6',
  },
  inputContainer: {
    position: 'relative',
    maxWidth: '720px',
    margin: '0 auto 32px',
    width: '100%',
  },
  mainInput: {
    width: '100%',
    padding: '24px 72px 24px 32px',
    fontSize: '17px',
    borderRadius: '20px',
    border: '1px solid var(--border)',
    background: 'rgba(30, 41, 59, 0.5)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    outline: 'none',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
    transition: 'all 0.3s ease',
  },
  sendButton: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    background: 'var(--primary)',
    color: 'white',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 15px rgba(79, 70, 229, 0.4)',
  },
  chipContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    justifyContent: 'center',
  },
  chip: {
    padding: '10px 20px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border)',
    borderRadius: '100px',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  chatWrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '900px',
    margin: '0 auto',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  messagesList: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    padding: '20px 20px 120px 20px',
  },
  messageRow: {
    display: 'flex',
    gap: '16px',
    maxWidth: '75%',
  },
  avatarBot: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, var(--primary), var(--accent))',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarUser: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'var(--border)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  messageBubble: {
    padding: '20px',
    borderRadius: '18px',
    fontSize: '16px',
    lineHeight: '1.6',
    boxShadow: 'var(--shadow-premium)',
  },
  userBubble: {
    background: 'var(--primary)',
    color: 'white',
    borderBottomRightRadius: '4px',
  },
  assistantBubble: {
    background: 'var(--card-bg)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    borderBottomLeftRadius: '4px',
  },
  routeHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    fontWeight: '800',
    color: 'var(--accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '12px',
    background: 'rgba(99, 102, 241, 0.1)',
    width: 'fit-content',
    padding: '4px 10px',
    borderRadius: '6px',
  },
  messageContent: {},
  sourcesRow: {
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
  },
  sourcesLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    marginRight: '4px',
  },
  sourcePill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    fontSize: '12px',
    color: 'var(--text-primary)',
    fontWeight: '500',
  },
  chatInputWrapper: {
    position: 'absolute',
    bottom: '0',
    left: '0',
    width: '100%',
    padding: '20px 20px 30px 20px',
    background: 'linear-gradient(to top, var(--background) 70%, transparent)',
    zIndex: 10,
  },
  chatInputContainer: {
    position: 'relative',
    width: '100%',
  },
  chatInput: {
    width: '100%',
    padding: '16px 60px 16px 24px',
    borderRadius: '14px',
    border: '1px solid var(--border)',
    background: 'var(--card-bg)',
    color: 'white',
    outline: 'none',
    boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
    fontSize: '15px',
  },
  chatSendButton: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    background: 'var(--primary)',
    color: 'white',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default ChatAssistant;
