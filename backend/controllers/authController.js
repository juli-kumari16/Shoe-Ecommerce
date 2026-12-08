import { db } from '../data/db.js';

// ==========================================
// 1. User Sign Up
// ==========================================
export const signup = (req, res) => {
  const { name, username, phone, password, confirmPassword } = req.body;
  const displayName = name || username;

  if (!displayName || !phone || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, phone number aur password sabhi zaroori hain!'
    });
  }

  const cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Kripya 10-digit valid phone number darj karein!'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password kam se kam 6 characters ka hona chahiye!'
    });
  }

  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Password aur Confirm Password match nahi kar rahe hain!'
    });
  }

  const users = db.getUsers();
  const existing = users.find((u) => u.phone === cleanPhone);

  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'Yeh phone number pehle se registered hai! Kripya Login karein.'
    });
  }

  const newUser = {
    id: users.length + 1,
    name: displayName.trim(),
    phone: cleanPhone,
    password: password,
    role: 'user',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  db.saveUsers(users);

  console.log(`[AUTH] New User Registered: ${newUser.name} (+91 ${newUser.phone})`);

  return res.status(201).json({
    success: true,
    message: `Account ban gaya! Swagat hai, ${newUser.name} 🎉`,
    user: {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      role: newUser.role
    },
    token: 'jwt-auth-token-' + Date.now()
  });
};

// ==========================================
// 2. User & Admin Login
// ==========================================
export const login = (req, res) => {
  const { phone, email, password } = req.body;
  const identifier = phone || email;

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Phone number / Email aur password dono zaroori hain!'
    });
  }

  const cleanPhone = phone ? phone.replace(/\D/g, '') : null;
  const users = db.getUsers();

  const foundUser = users.find((u) => {
    if (cleanPhone && u.phone === cleanPhone) return true;
    if (email && u.email && u.email.toLowerCase() === email.trim().toLowerCase()) return true;
    return false;
  });

  if (foundUser) {
    if (foundUser.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Password galat hai! Kripya sahi password dalein.'
      });
    }

    console.log(`[AUTH] User Logged In: ${foundUser.name} (Role: ${foundUser.role || 'user'})`);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${foundUser.name}! Login safalta-purvak ho gaya.`,
      user: {
        id: foundUser.id,
        name: foundUser.name,
        phone: foundUser.phone || '',
        email: foundUser.email || '',
        role: foundUser.role || 'user'
      },
      token: 'jwt-auth-token-' + Date.now()
    });
  }

  // Flexible demo login if phone is 10 digits & password >= 6
  if (cleanPhone && cleanPhone.length === 10 && password.length >= 6) {
    const demoUser = {
      id: users.length + 1,
      name: 'User ' + cleanPhone.slice(-4),
      phone: cleanPhone,
      password: password,
      role: 'user',
      createdAt: new Date().toISOString()
    };
    users.push(demoUser);
    db.saveUsers(users);

    return res.status(200).json({
      success: true,
      message: `Login successful! Swagat hai, ${demoUser.name}.`,
      user: {
        id: demoUser.id,
        name: demoUser.name,
        phone: demoUser.phone,
        role: 'user'
      },
      token: 'demo-token-' + Date.now()
    });
  }

  return res.status(401).json({
    success: false,
    message: 'User nahi mila ya password galat hai! Agar naye hain to Sign Up karein.'
  });
};

// ==========================================
// 3. Admin: Get All Users (User Section)
// ==========================================
export const getAllUsers = (req, res) => {
  const users = db.getUsers();
  const safeUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    phone: u.phone,
    email: u.email || 'N/A',
    role: u.role || 'user',
    createdAt: u.createdAt || new Date().toISOString()
  }));

  res.json({
    success: true,
    total: safeUsers.length,
    users: safeUsers
  });
};
