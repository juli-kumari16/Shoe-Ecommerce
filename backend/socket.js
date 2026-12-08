import { Server } from 'socket.io';
import { db } from './data/db.js';

let io = null;

// ========================================================
// SMART CONTEXT-AWARE AI KNOWLEDGE BASE & REPLY GENERATOR
// ========================================================
export const generateAIReply = (text, sessionId) => {
  const q = (text || '').toLowerCase().trim();
  const orders = db.getOrders();

  // 1. Order ID Match (e.g. SV-12345 or 12345)
  const orderMatch = text.match(/SV-?\d{4,6}/i);
  if (orderMatch) {
    let orderId = orderMatch[0].toUpperCase();
    if (!orderId.startsWith('SV-')) {
      orderId = 'SV-' + orderId.replace(/\D/g, '');
    }
    const foundOrder = orders.find((o) => o.id.toUpperCase() === orderId);
    if (foundOrder) {
      const itemsList = foundOrder.items.map((it) => it.name).join(', ');
      return `📦 **Order Details Found: #${foundOrder.id}**\n• Status: **${foundOrder.status}**\n• Item: ${itemsList}\n• Total Amount: ₹${foundOrder.totalAmount}\n• Shipping To: ${foundOrder.address?.city || 'India'} (${foundOrder.address?.fullName || ''})\n• UTR: ${foundOrder.payment?.utrNumber || 'N/A'}\n\n${
        foundOrder.status === 'Delivered'
          ? 'Aapka order deliver ho chuka hai! Thank you for choosing SoleVibe 🎉'
          : foundOrder.status === 'Accepted'
          ? 'Aapka order verify ho chuka hai aur packing & dispatch queue me hai 🚚'
          : 'Aapka order Payment Verification (Pending) me hai, Admin jaldi verify karega ⏳'
      }`;
    } else {
      return `Mujhe Order #${orderId} database me nahi mila. Kripya apna sahi 7-digit Order ID (jaise \`SV-66349\`) check karke dobara bhejiye ya phone number share karein.`;
    }
  }

  // 2. Track / Status queries
  if (q.includes('track') || q.includes('status') || q.includes('kahan hai') || q.includes('mera order') || q.includes('order')) {
    return '📦 Apna order live track karne ke liye apna **Order ID** (jaise `SV-66349`) yahan type karein, ya fir top navigation me **"Orders"** page par ja kar live tracking timeline dekh sakte hain!';
  }

  // 3. Human / Agent / Admin queries
  if (q.includes('human') || q.includes('agent') || q.includes('admin') || q.includes('call') || q.includes('baat') || q.includes('person') || q.includes('support')) {
    return '👨‍💼 Hamare **Live Human Support Executive** aapse connect hone ke liye ready hain! Aap upar **"Human Support"** tab choose kar sakte hain ya yahan apna sawal likhein — hamare Admin live reply karenge!';
  }

  // 4. Return / Exchange queries
  if (q.includes('return') || q.includes('exchange') || q.includes('wapas') || q.includes('replace') || q.includes('refund')) {
    return '🔄 **SoleVibe 7-Day Return & Exchange Policy:**\n• Delivery ke 7 din ke andar 100% free doorstep exchange ya return available hai.\n• Box aur tags intact hone chahiye.\n• Agar size me koi issue hai to hum bina kisi extra charge ke correct size replace kar denge!';
  }

  // 5. Size Guide queries
  if (q.includes('size') || q.includes('fitting') || q.includes('uk') || q.includes('chart') || q.includes('number')) {
    return '👟 **Size Guide (UK / India):**\n• SoleVibe par sabhi shoes standard **UK sizing** follow karte hain (UK 6, 7, 8, 9, 10, 11).\n• Standard fit ke liye apna normal sneaker size lein.\n• Agar aapke feet wide (chaude) hain to +1 size lena better rahega!';
  }

  // 6. Delivery Time / Shipping queries
  if (q.includes('delivery') || q.includes('shipping') || q.includes('time') || q.includes('kab') || q.includes('kitne din')) {
    return '🚚 **Fast Express Delivery:**\n• Delhi NCR & Major Metros: 1-2 Working Days\n• Rest of India: 3-5 Working Days\n• Sabhi prepaid UPI orders par delivery bilkul **FREE** hai!';
  }

  // 7. Payment / UPI / QR / UTR queries
  if (q.includes('pay') || q.includes('upi') || q.includes('qr') || q.includes('utr') || q.includes('cod')) {
    return '💳 **Payment & Verification:**\n• Hum instant UPI QR Payment support karte hain (Google Pay, PhonePe, Paytm, BHIM).\n• Payment karne ke baad bank receipt se **12-digit UTR number** submit karein for instant verification!';
  }

  // 8. Discount / Coupon queries
  if (q.includes('discount') || q.includes('coupon') || q.includes('offer') || q.includes('promo') || q.includes('code') || q.includes('sale')) {
    return '🏷️ **Active Sneaker Deals:**\n• Promo Code: **`SOLE10`** use karein 10% instant discount ke liye!\n• Trending Kicks collection par **25% - 40% OFF** live hai.';
  }

  // 9. Greetings
  if (q.startsWith('hi') || q.startsWith('hello') || q.startsWith('hey') || q.includes('namaste') || q.includes('kese') || q.includes('kaise')) {
    return '👋 Namaste! SoleVibe Sneaker Assistant me aapka swagat hai. Main aapki kya madad kar sakta hoon? Aap mujhse size guide, trending kicks, order tracking ya returns ke baare me pooch sakte hain!';
  }

  // 10. Default helpful answer
  return 'Main SoleVibe AI Assistant hoon! 👟\nAap mujhse kisi bhi shoe ke baare me pooch sakte hain, apna **Order ID (jaise SV-12345)** track karwa sakte hain, ya fir upar **"Human Support"** tab choose karke hamare live Admin executive se direct 1-on-1 chat kar sakte hain!';
};

// ========================================================
// SOCKET SERVER INITIALIZATION & EVENT HANDLERS
// ========================================================
export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: '*', // Allow connections from frontend
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    console.log(`⚡ [SOCKET.IO] Connected client: ${socket.id}`);

    // ========================================================
    // 1. CUSTOMER: Join Individual Chat Room
    // ========================================================
    socket.on('chat:join', ({ sessionId, userName, userPhone }) => {
      if (!sessionId) return;

      const roomName = `room_${sessionId}`;
      socket.join(roomName);
      socket.sessionId = sessionId;

      let chats = db.getChats();
      let session = chats.find((c) => c.sessionId === sessionId);

      if (!session) {
        session = {
          sessionId,
          userName: userName?.trim() || 'Guest Customer',
          userPhone: userPhone?.trim() || '',
          mode: 'ai',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          unreadAdmin: 0,
          messages: [
            {
              id: 'msg_welcome_' + Date.now(),
              sender: 'ai',
              senderName: 'SoleBot AI',
              text: '👋 Namaste! Main SoleVibe AI Assistant hoon. Sneaker recommendations, sizing, order status ya delivery related kuch bhi puchiye! 👟',
              timestamp: new Date().toISOString()
            }
          ]
        };
        chats.unshift(session);
        db.saveChats(chats);
      } else {
        // Update user name/phone if recently logged in
        if (userName && session.userName !== userName) session.userName = userName;
        if (userPhone && session.userPhone !== userPhone) session.userPhone = userPhone;
        db.saveChats(chats);
      }

      console.log(`💬 [CHAT] User joined room ${roomName} (${session.userName})`);
      socket.emit('chat:history', session);
    });

    // ========================================================
    // 2. CUSTOMER: Send Message (AI or Human mode)
    // ========================================================
    socket.on('chat:message', ({ sessionId, text, mode }) => {
      if (!sessionId || !text || !text.trim()) return;

      let chats = db.getChats();
      let session = chats.find((c) => c.sessionId === sessionId);
      if (!session) return;

      const userMsg = {
        id: 'msg_' + Date.now(),
        sender: 'user',
        senderName: session.userName,
        text: text.trim(),
        timestamp: new Date().toISOString()
      };

      session.messages.push(userMsg);
      session.updatedAt = new Date().toISOString();
      session.mode = mode || session.mode || 'ai';
      session.unreadAdmin = (session.unreadAdmin || 0) + 1;

      // Deliver to customer room
      io.to(`room_${sessionId}`).emit('chat:new_message', {
        sessionId,
        message: userMsg
      });

      // Notify Admin room about incoming customer message
      io.to('admin_chat_room').emit('chat:admin_notification', {
        sessionId,
        userName: session.userName,
        userPhone: session.userPhone,
        message: userMsg,
        unreadAdmin: session.unreadAdmin,
        session
      });

      // If in AI mode, provide instant smart AI reply!
      if (session.mode === 'ai') {
        setTimeout(() => {
          const aiReplyText = generateAIReply(text, sessionId);
          const aiMsg = {
            id: 'msg_' + (Date.now() + 1),
            sender: 'ai',
            senderName: 'SoleBot AI',
            text: aiReplyText,
            timestamp: new Date().toISOString()
          };

          // Re-fetch in case admin modified concurrently
          let currentChats = db.getChats();
          let currentSession = currentChats.find((c) => c.sessionId === sessionId);
          if (currentSession) {
            currentSession.messages.push(aiMsg);
            currentSession.updatedAt = new Date().toISOString();
            db.saveChats(currentChats);

            io.to(`room_${sessionId}`).emit('chat:new_message', {
              sessionId,
              message: aiMsg
            });

            io.to('admin_chat_room').emit('chat:admin_session_updated', currentSession);
          }
        }, 500);
      } else {
        db.saveChats(chats);
      }
    });

    // ========================================================
    // 3. ADMIN: Join Admin Chat Room & Get All Sessions
    // ========================================================
    socket.on('chat:admin_join', () => {
      socket.join('admin_chat_room');
      const chats = db.getChats();
      console.log(`🛡️ [CHAT] Admin joined admin_chat_room (${chats.length} active customer sessions)`);
      socket.emit('chat:all_sessions', chats);
    });

    // ========================================================
    // 4. ADMIN: Reply to Individual Customer Live
    // ========================================================
    socket.on('chat:admin_reply', ({ sessionId, text }) => {
      if (!sessionId || !text || !text.trim()) return;

      let chats = db.getChats();
      let session = chats.find((c) => c.sessionId === sessionId);
      if (!session) return;

      const adminMsg = {
        id: 'msg_' + Date.now(),
        sender: 'admin',
        senderName: 'SoleVibe Support (Admin)',
        text: text.trim(),
        timestamp: new Date().toISOString()
      };

      session.messages.push(adminMsg);
      session.updatedAt = new Date().toISOString();
      session.unreadAdmin = 0; // Admin replied, mark as read
      session.mode = 'human';  // Automatically switch to human mode
      db.saveChats(chats);

      // Deliver message specifically to this individual customer!
      io.to(`room_${sessionId}`).emit('chat:new_message', {
        sessionId,
        message: adminMsg
      });

      // Update admin room
      io.to('admin_chat_room').emit('chat:admin_session_updated', session);
      console.log(`⚡ [CHAT] Admin replied to ${session.userName} (${sessionId}): "${text.trim()}"`);
    });

    // ========================================================
    // 5. ADMIN: Mark Session Read
    // ========================================================
    socket.on('chat:admin_mark_read', ({ sessionId }) => {
      if (!sessionId) return;
      let chats = db.getChats();
      let session = chats.find((c) => c.sessionId === sessionId);
      if (session) {
        session.unreadAdmin = 0;
        db.saveChats(chats);
        io.to('admin_chat_room').emit('chat:admin_session_updated', session);
      }
    });

    socket.on('disconnect', () => {
      console.log(`🔌 [SOCKET.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  return io;
};
