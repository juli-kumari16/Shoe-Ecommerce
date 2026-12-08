import React, { useState, useEffect, useRef } from 'react';
import './ChatWidget.css';
import { socket } from '../services/socket';
import {
  MessageCircleIcon,
  CloseIcon,
  SendIcon,
  BotIcon,
  HeadphonesIcon,
  SparklesIcon,
  CheckIcon
} from './Icons';

export default function ChatWidget({ currentUser, onNavigateOrders }) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatMode, setChatMode] = useState('ai'); // 'ai' | 'human'
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Compute persistent individual session ID
  const getSessionId = () => {
    if (currentUser?.phone) {
      return 'user_' + currentUser.phone.replace(/\D/g, '');
    }
    let localId = localStorage.getItem('solevibe_chat_session');
    if (!localId) {
      localId = 'guest_' + Math.floor(10000 + Math.random() * 90000);
      localStorage.setItem('solevibe_chat_session', localId);
    }
    return localId;
  };

  const sessionId = getSessionId();
  const userName = currentUser?.name || 'Guest Shopper';
  const userPhone = currentUser?.phone || '';

  // Scroll to bottom on new messages
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto'
    });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom(false);
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom(true);
  }, [messages, isTyping]);

  // Connect to socket and join individual customer room
  useEffect(() => {
    const handleConnect = () => {
      setIsSocketConnected(true);
      socket.emit('chat:join', { sessionId, userName, userPhone });
    };

    const handleDisconnect = () => setIsSocketConnected(false);

    const handleHistory = (sessionData) => {
      if (sessionData && Array.isArray(sessionData.messages)) {
        setMessages(sessionData.messages);
        if (sessionData.mode) {
          setChatMode(sessionData.mode);
        }
      }
    };

    const handleNewMessage = ({ sessionId: msgSessionId, message }) => {
      if (msgSessionId === sessionId && message) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });

        if (message.sender === 'ai' || message.sender === 'admin') {
          setIsTyping(false);
        }

        // If chat popup is closed and message is from admin or ai, increment unread badge!
        if (!isOpen && message.sender !== 'user') {
          setUnreadCount((c) => c + 1);
        }
      }
    };

    if (socket.connected) {
      setIsSocketConnected(true);
      socket.emit('chat:join', { sessionId, userName, userPhone });
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('chat:history', handleHistory);
    socket.on('chat:new_message', handleNewMessage);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('chat:history', handleHistory);
      socket.off('chat:new_message', handleNewMessage);
    };
  }, [sessionId, userName, userPhone, isOpen]);

  // Send message handler
  const handleSendMessage = (textToSend = null) => {
    const messageContent = (textToSend !== null ? textToSend : inputText).trim();
    if (!messageContent) return;

    if (chatMode === 'ai') {
      setIsTyping(true);
    }

    socket.emit('chat:message', {
      sessionId,
      text: messageContent,
      mode: chatMode
    });

    if (textToSend === null) {
      setInputText('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quick Action Chips
  const quickChips = [
    { label: 'Track My Order 📦', text: 'Mera order kahan hai? Order status track karna hai' },
    { label: 'Size Guide 👟', text: 'Shoe sizing guide kya hai? Konsa size order karun?' },
    { label: 'Return Policy 🔄', text: 'SoleVibe return aur exchange policy kya hai?' },
    { label: 'Discount Codes 🏷️', text: 'Koi discount coupon ya offer chal raha hai?' },
    { label: 'Talk to Human 👨‍💼', text: 'Mujhe human support executive / admin se baat karni hai' }
  ];

  const formatTime = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <aside className="solevibe-chat-widget-root" aria-label="Customer Support and AI Assistant">
      {/* ======================================================== */}
      {/* 1. FLOATING CHAT TRIGGER BUTTON                          */}
      {/* ======================================================== */}
      {!isOpen && (
        <button
          type="button"
          className="chat-floating-trigger"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Reply & Live Support Chat"
        >
          <div className="trigger-icon-box">
            <MessageCircleIcon size={22} className="chat-bubble-svg" />
            <span className="floating-pulse-ring"></span>
          </div>

          <div className="trigger-label-col">
            <span className="trigger-title">Ask AI / Support</span>
            <span className="trigger-status-row">
              <span className="dot-live"></span>
              <span className="status-text">Online • Instant</span>
            </span>
          </div>

          {unreadCount > 0 && (
            <span className="trigger-unread-badge">{unreadCount}</span>
          )}
        </button>
      )}

      {/* ======================================================== */}
      {/* 2. CHAT POPUP WINDOW                                     */}
      {/* ======================================================== */}
      {isOpen && (
        <div className="chat-popup-container" role="dialog" aria-modal="true">
          {/* Header */}
          <div className="chat-popup-header">
            <div className="header-agent-info">
              <div className="agent-avatar-wrap">
                {chatMode === 'ai' ? (
                  <div className="avatar-icon-ai">
                    <SparklesIcon size={18} />
                  </div>
                ) : (
                  <div className="avatar-icon-human">
                    <HeadphonesIcon size={18} />
                  </div>
                )}
                <span className="avatar-online-dot"></span>
              </div>

              <div className="agent-text-col">
                <div className="agent-name-row">
                  <h4>{chatMode === 'ai' ? 'SoleBot AI Assistant' : 'SoleVibe Live Support'}</h4>
                  <span className="mode-pill-active">
                    {chatMode === 'ai' ? 'AI Bot' : 'Admin Live'}
                  </span>
                </div>
                <p className="agent-status-sub">
                  {isSocketConnected ? '⚡ Connected via WebSocket' : 'Connecting...'}
                </p>
              </div>
            </div>

            <div className="header-action-btns">
              <button
                type="button"
                className="btn-chat-close"
                onClick={() => setIsOpen(false)}
                title="Close chat popup"
              >
                <CloseIcon size={18} />
              </button>
            </div>
          </div>

          {/* Mode Switcher Tabs: AI Reply vs Human Support */}
          <div className="chat-mode-tabs">
            <button
              type="button"
              className={`mode-tab-btn ${chatMode === 'ai' ? 'active' : ''}`}
              onClick={() => setChatMode('ai')}
            >
              <BotIcon size={16} />
              <span>Instant AI Reply</span>
            </button>
            <button
              type="button"
              className={`mode-tab-btn ${chatMode === 'human' ? 'active' : ''}`}
              onClick={() => setChatMode('human')}
            >
              <HeadphonesIcon size={16} />
              <span>Human Support (Admin)</span>
            </button>
          </div>

          {/* Mode Info Bar */}
          <div className="chat-mode-banner">
            {chatMode === 'ai' ? (
              <span>🤖 Sizing, tracking, return policies aur sneakers ke liye instant AI reply.</span>
            ) : (
              <span>👨‍💼 Live 1-on-1 direct human chat with SoleVibe Admin via WebSocket.</span>
            )}
          </div>

          {/* Quick Action Suggestion Chips (especially helpful in AI mode) */}
          <div className="chat-quick-chips">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className="quick-chip-btn"
                onClick={() => handleSendMessage(chip.text)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Messages Body */}
          <div className="chat-messages-area">
            {messages.length === 0 ? (
              <div className="chat-empty-state">
                <div className="empty-sparkle-icon">✨</div>
                <h5>Welcome to SoleVibe Support!</h5>
                <p>Kuch bhi poochiye ya neeche diye gaye prompts par click karein.</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                const isAi = msg.sender === 'ai';
                const isAdmin = msg.sender === 'admin';

                return (
                  <div
                    key={msg.id || index}
                    className={`chat-msg-row ${
                      isUser ? 'msg-user' : isAi ? 'msg-ai' : 'msg-admin'
                    }`}
                  >
                    {!isUser && (
                      <div className="msg-avatar-tag">
                        {isAi ? <BotIcon size={13} /> : <HeadphonesIcon size={13} />}
                      </div>
                    )}

                    <div className="msg-bubble-wrap">
                      <div className="msg-sender-label">
                        {isUser
                          ? 'You'
                          : isAi
                          ? 'SoleBot AI ✨'
                          : '🛡️ SoleVibe Admin Support'}
                      </div>

                      <div className="msg-text-content">
                        {msg.text.split('\n').map((line, i) => (
                          <React.Fragment key={i}>
                            {line}
                            {i < msg.text.split('\n').length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </div>

                      <span className="msg-time-stamp">{formatTime(msg.timestamp)}</span>
                    </div>
                  </div>
                );
              })
            )}

            {/* AI Typing Indicator */}
            {isTyping && (
              <div className="chat-msg-row msg-ai">
                <div className="msg-avatar-tag">
                  <BotIcon size={13} />
                </div>
                <div className="msg-bubble-wrap typing-bubble">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="typing-text">SoleBot typing...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            className="chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="chat-text-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                chatMode === 'ai'
                  ? 'Ask SoleBot AI anything...'
                  : 'Message SoleVibe Admin Support...'
              }
            />
            <button
              type="submit"
              className={`btn-chat-send ${inputText.trim() ? 'has-text' : ''}`}
              disabled={!inputText.trim()}
              title="Send message"
            >
              <SendIcon size={16} />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
