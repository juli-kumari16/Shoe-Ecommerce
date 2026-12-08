import React, { useState, useEffect, useRef } from 'react';
import './AdminChatManager.css';
import { socket } from '../services/socket';
import { apiUrl } from '../config/api';
import {
  SearchIcon,
  SendIcon,
  HeadphonesIcon,
  BotIcon,
  CheckIcon,
  SparklesIcon,
  UserIcon,
  ChevronLeftIcon
} from './Icons';

export default function AdminChatManager({ showActionToast }) {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'human' | 'ai'

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const selectedSession = sessions.find((s) => s.sessionId === selectedSessionId);

  // Auto-scroll chat thread to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedSession?.messages]);

  // Connect to Admin Chat Room on mount
  useEffect(() => {
    const handleConnect = () => {
      socket.emit('chat:admin_join');
    };

    const handleAllSessions = (allChats) => {
      if (Array.isArray(allChats)) {
        setSessions(allChats);
        // On desktop (screen > 860px), auto-select first conversation
        if (allChats.length > 0 && !selectedSessionId) {
          if (typeof window !== 'undefined' && window.innerWidth > 860) {
            setSelectedSessionId(allChats[0].sessionId);
          }
        }
      }
    };

    const handleAdminNotification = ({ sessionId, userName, message, session }) => {
      setSessions((prev) => {
        const index = prev.findIndex((s) => s.sessionId === sessionId);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = session || {
            ...updated[index],
            messages: [...updated[index].messages, message],
            unreadAdmin: (updated[index].unreadAdmin || 0) + 1,
            updatedAt: new Date().toISOString()
          };
          // Move updated session to top
          const [item] = updated.splice(index, 1);
          return [item, ...updated];
        } else if (session) {
          return [session, ...prev];
        }
        return prev;
      });

      if (showActionToast) {
        showActionToast(`💬 New Message from ${userName || 'Customer'}: "${message?.text?.slice(0, 30)}..."`);
      }
    };

    const handleSessionUpdated = (updatedSession) => {
      setSessions((prev) =>
        prev.map((s) => (s.sessionId === updatedSession.sessionId ? updatedSession : s))
      );
    };

    const handleNewMessage = ({ sessionId, message }) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.sessionId === sessionId) {
            if (s.messages.some((m) => m.id === message.id)) return s;
            return {
              ...s,
              messages: [...s.messages, message],
              updatedAt: new Date().toISOString()
            };
          }
          return s;
        })
      );
    };

    if (socket.connected) {
      socket.emit('chat:admin_join');
    }

    socket.on('connect', handleConnect);
    socket.on('chat:all_sessions', handleAllSessions);
    socket.on('chat:admin_notification', handleAdminNotification);
    socket.on('chat:admin_session_updated', handleSessionUpdated);
    socket.on('chat:new_message', handleNewMessage);

    // Initial REST sync fetch as safety fallback
    fetch(apiUrl('/api/chats'))
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.chats)) {
          setSessions(data.chats);
          if (data.chats.length > 0 && !selectedSessionId) {
            if (typeof window !== 'undefined' && window.innerWidth > 860) {
              setSelectedSessionId(data.chats[0].sessionId);
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      socket.off('connect', handleConnect);
      socket.off('chat:all_sessions', handleAllSessions);
      socket.off('chat:admin_notification', handleAdminNotification);
      socket.off('chat:admin_session_updated', handleSessionUpdated);
      socket.off('chat:new_message', handleNewMessage);
    };
  }, [showActionToast]);

  // Select a customer session
  const handleSelectSession = (sessionId) => {
    setSelectedSessionId(sessionId);
    // Mark as read in backend
    socket.emit('chat:admin_mark_read', { sessionId });
    setSessions((prev) =>
      prev.map((s) => (s.sessionId === sessionId ? { ...s, unreadAdmin: 0 } : s))
    );
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  // Send admin reply
  const handleSendReply = (textToSend = null) => {
    const text = (textToSend !== null ? textToSend : replyText).trim();
    if (!text || !selectedSessionId) return;

    socket.emit('chat:admin_reply', {
      sessionId: selectedSessionId,
      text: text
    });

    if (textToSend === null) {
      setReplyText('');
    }
  };

  // Canned quick replies for admin
  const quickReplies = [
    'Aapka order verify ho gaya hai, jaldi hi dispatch hoga ✓',
    'Aapka order 2-3 working days me deliver ho jayega 🚚',
    'Kripya apna 12-digit UPI UTR number confirm karein 💳',
    'Size exchange ke liye hum doorstep replacement arrange kar rahe hain 👟',
    'Aapki query resolve ho gayi hai. Any other help needed? 😊'
  ];

  // Filter sessions
  const filteredSessions = sessions.filter((s) => {
    if (filterMode === 'human' && s.mode !== 'human') return false;
    if (filterMode === 'ai' && s.mode !== 'ai') return false;

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase().trim();
      const matchName = s.userName?.toLowerCase().includes(q);
      const matchPhone = s.userPhone?.includes(q);
      const matchId = s.sessionId?.toLowerCase().includes(q);
      const matchLastMsg = s.messages?.[s.messages.length - 1]?.text?.toLowerCase().includes(q);
      return matchName || matchPhone || matchId || matchLastMsg;
    }
    return true;
  });

  const formatTime = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className={`admin-chat-manager-root ${selectedSessionId ? 'has-active-session' : ''}`}>
      {/* ======================================================== */}
      {/* LEFT COLUMN: ACTIVE CUSTOMER SESSIONS LIST               */}
      {/* ======================================================== */}
      <aside className="chat-sessions-sidebar">
        {/* Search & Filter Header */}
        <div className="sessions-header">
          <div className="sessions-title-row">
            <h3>Customer Chats</h3>
            <span className="sessions-count-pill">{sessions.length} Active</span>
          </div>

          <div className="sessions-search-box">
            <SearchIcon size={15} />
            <input
              type="text"
              placeholder="Search by customer, phone, text..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
          </div>

          <div className="sessions-mode-filters">
            <button
              type="button"
              className={`mode-filter-pill ${filterMode === 'all' ? 'active' : ''}`}
              onClick={() => setFilterMode('all')}
            >
              All ({sessions.length})
            </button>
            <button
              type="button"
              className={`mode-filter-pill ${filterMode === 'human' ? 'active' : ''}`}
              onClick={() => setFilterMode('human')}
            >
              👨‍💼 Human Live
            </button>
            <button
              type="button"
              className={`mode-filter-pill ${filterMode === 'ai' ? 'active' : ''}`}
              onClick={() => setFilterMode('ai')}
            >
              🤖 AI Assisted
            </button>
          </div>
        </div>

        {/* Sessions List */}
        <div className="sessions-list-scroll">
          {filteredSessions.length === 0 ? (
            <div className="sessions-empty-state">
              <p>Koi active chat nahi mila.</p>
            </div>
          ) : (
            filteredSessions.map((session) => {
              const isSelected = session.sessionId === selectedSessionId;
              const lastMsg = session.messages?.[session.messages.length - 1];
              const initials = (session.userName || 'G')
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              return (
                <div
                  key={session.sessionId}
                  className={`session-card-item ${isSelected ? 'selected' : ''} ${
                    session.unreadAdmin > 0 ? 'has-unread' : ''
                  }`}
                  onClick={() => handleSelectSession(session.sessionId)}
                >
                  <div className="session-avatar">
                    {initials}
                    <span className="session-online-dot"></span>
                  </div>

                  <div className="session-info-col">
                    <div className="session-name-row">
                      <span className="session-user-name">{session.userName}</span>
                      <span className="session-time-text">
                        {lastMsg ? formatTime(lastMsg.timestamp) : ''}
                      </span>
                    </div>

                    <div className="session-meta-row">
                      <span className="session-phone">
                        {session.userPhone ? `+91 ${session.userPhone}` : 'Guest Shopper'}
                      </span>
                      <span className={`session-mode-badge ${session.mode}`}>
                        {session.mode === 'human' ? 'Live Human' : 'AI Bot'}
                      </span>
                    </div>

                    <p className="session-last-msg">
                      {lastMsg?.sender === 'admin' && 'You: '}
                      {lastMsg?.sender === 'ai' && 'AI: '}
                      {lastMsg ? lastMsg.text : 'New session started'}
                    </p>
                  </div>

                  {session.unreadAdmin > 0 && (
                    <span className="session-unread-counter">
                      {session.unreadAdmin}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* ======================================================== */}
      {/* RIGHT COLUMN: ACTIVE CONVERSATION THREAD                  */}
      {/* ======================================================== */}
      <main className="chat-thread-container">
        {selectedSession ? (
          <>
            {/* Thread Header */}
            <header className="thread-top-header">
              <div className="thread-user-details">
                {/* Mobile Back Button to return to Customer List */}
                <button
                  type="button"
                  className="btn-back-to-sessions"
                  onClick={() => setSelectedSessionId(null)}
                  title="Back to all customer chats"
                >
                  <ChevronLeftIcon size={18} />
                  <span>Chats</span>
                </button>

                <div className="thread-avatar">
                  {(selectedSession.userName || 'U').slice(0, 2).toUpperCase()}
                </div>
                <div className="thread-name-col">
                  <div className="thread-title-line">
                    <h4>{selectedSession.userName}</h4>
                    <span className={`thread-mode-tag ${selectedSession.mode}`}>
                      {selectedSession.mode === 'human'
                        ? '👨‍💼 Human Support'
                        : '🤖 AI Assisted'}
                    </span>
                  </div>
                  <span className="thread-phone-sub">
                    {selectedSession.userPhone ? `+91 ${selectedSession.userPhone}` : 'Guest'}
                  </span>
                </div>
              </div>

              <div className="thread-header-actions">
                <div className="socket-live-pill">
                  <span className="live-dot-pulse"></span>
                  <span className="socket-live-text">Live Socket</span>
                </div>
              </div>
            </header>

            {/* Quick Canned Replies Bar */}
            <div className="thread-quick-replies-bar">
              <span className="quick-lbl">Quick Replies:</span>
              <div className="quick-replies-scroll">
                {quickReplies.map((qText, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn-quick-reply"
                    onClick={() => handleSendReply(qText)}
                  >
                    {qText}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="thread-messages-scroll">
              {selectedSession.messages?.map((msg, index) => {
                const isUser = msg.sender === 'user';
                const isAi = msg.sender === 'ai';
                const isAdmin = msg.sender === 'admin';

                return (
                  <div
                    key={msg.id || index}
                    className={`thread-msg-item ${
                      isAdmin ? 'msg-admin-sent' : isAi ? 'msg-ai-sent' : 'msg-user-sent'
                    }`}
                  >
                    <div className="thread-bubble-content">
                      <div className="bubble-sender-title">
                        {isUser && `👤 ${selectedSession.userName}`}
                        {isAi && '🤖 SoleBot AI'}
                        {isAdmin && '🛡️ You (SoleVibe Admin)'}
                      </div>

                      <div className="bubble-text">
                        {msg.text.split('\n').map((line, lIdx) => (
                          <React.Fragment key={lIdx}>
                            {line}
                            {lIdx < msg.text.split('\n').length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </div>

                      <span className="bubble-timestamp">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Admin Reply Bar */}
            <form
              className="thread-reply-bar"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendReply();
              }}
            >
              <input
                ref={inputRef}
                type="text"
                className="admin-reply-input"
                placeholder={`Reply to ${selectedSession.userName}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button
                type="submit"
                className={`btn-admin-send-reply ${replyText.trim() ? 'active' : ''}`}
                disabled={!replyText.trim()}
                title="Send Reply"
              >
                <SendIcon size={16} />
                <span className="send-btn-label">Send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="thread-empty-placeholder">
            <HeadphonesIcon size={48} />
            <h3>No Customer Selected</h3>
            <p>Select a customer from the left list to start live chatting via WebSocket.</p>
          </div>
        )}
      </main>
    </div>
  );
}
