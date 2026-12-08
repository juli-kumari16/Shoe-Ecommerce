import { db } from '../data/db.js';
import { getIO } from '../socket.js';

// ==========================================
// 1. Create New Order (Checkout Flow)
// ==========================================
export const createOrder = (req, res) => {
  const { items, address, payment, totalAmount } = req.body;

  if (!items || !items.length || !address || !payment || !payment.utrNumber) {
    return res.status(400).json({
      success: false,
      message: 'Items, shipping address aur 12-digit UTR number zaroori hain!'
    });
  }

  const orders = db.getOrders();
  const newOrderId = 'SV-' + Math.floor(10000 + Math.random() * 90000);

  const calcTotal =
    totalAmount ||
    items.reduce((sum, it) => sum + (it.price || 0) * (it.quantity || 1), 0);

  const newOrder = {
    id: newOrderId,
    createdAt: new Date().toISOString(),
    status: 'Pending', // Pending verification as requested
    items: items,
    totalAmount: calcTotal,
    address: {
      fullName: address.fullName?.trim() || 'Valued Customer',
      phone: address.phone?.trim() || '',
      pincode: address.pincode?.trim() || '',
      houseNo: address.houseNo?.trim() || '',
      area: address.area?.trim() || '',
      city: address.city?.trim() || '',
      state: address.state?.trim() || '',
      type: address.type || 'Home'
    },
    payment: {
      mode: payment.mode || 'UPI',
      vpa: payment.vpa || 'solevibe.pay@okaxis',
      utrNumber: payment.utrNumber.trim(),
      paidAt: new Date().toISOString(),
      verified: false
    }
  };

  orders.unshift(newOrder);
  db.saveOrders(orders);

  console.log(`[ORDER] Placed: ${newOrder.id} | UTR: ${newOrder.payment.utrNumber} | Status: Pending`);

  // Real-time broadcast to Admin Dashboard
  const io = getIO();
  if (io) {
    io.emit('order:created', newOrder);
    console.log(`⚡ [SOCKET.IO] Broadcasted 'order:created' for #${newOrder.id}`);
  }

  res.status(201).json({
    success: true,
    message: 'Order safalta-purvak place ho gaya! Status: Pending verification ⏳',
    order: newOrder
  });
};

// ==========================================
// 2. Get All Orders (With Filters & Search)
// ==========================================
export const getAllOrders = (req, res) => {
  const { status, search } = req.query;
  let orders = db.getOrders();

  // Filter by status (Pending, Accepted, Delivered, Cancelled)
  if (status && status !== 'all') {
    orders = orders.filter(
      (o) => o.status.toLowerCase() === status.toLowerCase()
    );
  }

  // Search by Order ID, Customer Name, Phone, or UTR Number
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    orders = orders.filter((o) => {
      const matchId = o.id.toLowerCase().includes(q);
      const matchName = o.address?.fullName?.toLowerCase().includes(q);
      const matchPhone = o.address?.phone?.includes(q);
      const matchUtr = o.payment?.utrNumber?.toLowerCase().includes(q);
      return matchId || matchName || matchPhone || matchUtr;
    });
  }

  res.json({
    success: true,
    total: orders.length,
    orders: orders
  });
};

// ==========================================
// 3. Get User Orders By Phone
// ==========================================
export const getUserOrders = (req, res) => {
  const { phone } = req.params;
  const orders = db.getOrders();

  const userOrders = orders.filter(
    (o) => o.address?.phone?.replace(/\D/g, '') === phone.replace(/\D/g, '')
  );

  res.json({
    success: true,
    count: userOrders.length,
    orders: userOrders
  });
};

// ==========================================
// 4. Update Order Status (Admin: Accept, Deliver, Cancel)
// ==========================================
export const updateOrderStatus = (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  if (!status) {
    return res.status(400).json({
      success: false,
      message: 'Status batana zaroori hai!'
    });
  }

  const orders = db.getOrders();
  const index = orders.findIndex((o) => o.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Order nahi mila!'
    });
  }

  const existing = orders[index];
  const oldStatus = existing.status;

  existing.status = status;
  if (status === 'Accepted' || status === 'Processing') {
    existing.payment.verified = true;
    existing.acceptedAt = new Date().toISOString();
  } else if (status === 'Delivered') {
    existing.deliveredAt = new Date().toISOString();
  }

  if (note) {
    existing.adminNote = note;
  }

  orders[index] = existing;
  db.saveOrders(orders);

  console.log(`[ORDER] Updated: ${id} status from ${oldStatus} -> ${status}`);

  // Real-time broadcast to all connected clients (User OrdersPage & Admin)
  const io = getIO();
  if (io) {
    io.emit('order:updated', existing);
    console.log(`⚡ [SOCKET.IO] Broadcasted 'order:updated' for #${existing.id} (${status})`);
  }

  res.json({
    success: true,
    message: `Order #${id} status "${status}" me update ho gaya!`,
    order: existing
  });
};

// ==========================================
// 5. Admin: Accept Order Shortcut
// ==========================================
export const acceptOrder = (req, res) => {
  req.body = { status: 'Accepted' };
  return updateOrderStatus(req, res);
};

// ==========================================
// 6. Admin: Deliver Order Shortcut
// ==========================================
export const deliverOrder = (req, res) => {
  req.body = { status: 'Delivered' };
  return updateOrderStatus(req, res);
};
