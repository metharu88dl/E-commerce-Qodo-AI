const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Email configuration (using Gmail test - no actual email sent in demo mode)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'your-email@gmail.com',
    pass: process.env.GMAIL_PASSWORD || 'your-app-password'
  }
});

// Verification token storage (in-memory, expires in 24 hours)
let verificationTokens = {};

// Helper function: Validate Gmail address
function isValidGmail(email) {
  const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
  return gmailRegex.test(email);
}

// Helper function: Generate verification token
function generateVerificationToken(email) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  verificationTokens[token] = {
    email,
    expiresAt,
    verified: false
  };
  
  return token;
}

// Helper function: Send verification email
async function sendVerificationEmail(email, token) {
  const verificationLink = `http://localhost:${PORT}/verify-email?token=${token}`;
  
  const mailOptions = {
    from: process.env.GMAIL_USER || 'your-email@gmail.com',
    to: email,
    subject: '✉️ Verify Your Email - E-Commerce Store',
    html: `
      <h2>Welcome to E-Commerce Store!</h2>
      <p>Thank you for your order. Please verify your email address by clicking the button below:</p>
      <p style="margin-top: 20px;">
        <a href="${verificationLink}" style="background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Verify Email Address
        </a>
      </p>
      <p style="margin-top: 20px; color: #666;">Or copy and paste this link in your browser:</p>
      <p><code>${verificationLink}</code></p>
      <p style="margin-top: 30px; color: #999; font-size: 12px;">This link will expire in 24 hours.</p>
    `
  };
  
  try {
    // In production, actually send email
    // await transporter.sendMail(mailOptions);
    
    // For now, just log it (demo mode)
    console.log(`✉️ Verification email would be sent to: ${email}`);
    console.log(`📧 Verification token: ${token}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

// In-memory storage
let products = [
  {
    id: '1',
    name: 'Laptop',
    price: 999.99,
    description: 'High-performance laptop',
    image: 'https://via.placeholder.com/200?text=Laptop'
  },
  {
    id: '2',
    name: 'Mouse',
    price: 29.99,
    description: 'Wireless mouse',
    image: 'https://via.placeholder.com/200?text=Mouse'
  },
  {
    id: '3',
    name: 'Keyboard',
    price: 79.99,
    description: 'Mechanical keyboard',
    image: 'https://via.placeholder.com/200?text=Keyboard'
  },
  {
    id: '4',
    name: 'Monitor',
    price: 299.99,
    description: '27-inch 4K monitor',
    image: 'https://via.placeholder.com/200?text=Monitor'
  },
  {
    id: '5',
    name: 'Headphones',
    price: 149.99,
    description: 'Noise-cancelling headphones',
    image: 'https://via.placeholder.com/200?text=Headphones'
  }
];

let orders = [];

// Routes

// Get all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

// Create order (with Gmail validation)
app.post('/api/orders', async (req, res) => {
  const { items, customerName, customerEmail } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'Order must contain items' });
  }

  // GMAIL VALIDATION
  if (!isValidGmail(customerEmail)) {
    return res.status(400).json({ 
      message: 'Only Gmail addresses are accepted. Please use a @gmail.com email address.',
      requiresGmail: true
    });
  }

  const verificationToken = generateVerificationToken(customerEmail);
  const order = {
    id: uuidv4(),
    items,
    customerName,
    customerEmail,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: new Date().toISOString(),
    emailVerified: false,
    verificationToken,
    verificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };

  // Send verification email
  await sendVerificationEmail(customerEmail, verificationToken);

  orders.push(order);
  res.status(201).json({
    ...order,
    message: 'Order created! Please check your Gmail inbox to verify your email address.'
  });
});

// Get all orders
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// Get single order
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }
  res.json(order);
});

// Verify email endpoint
app.get('/api/verify-email/:token', (req, res) => {
  const { token } = req.params;
  
  if (!verificationTokens[token]) {
    return res.status(400).json({ message: 'Invalid or expired verification token' });
  }

  const tokenData = verificationTokens[token];
  
  // Check if token expired
  if (new Date() > new Date(tokenData.expiresAt)) {
    delete verificationTokens[token];
    return res.status(400).json({ message: 'Verification token has expired' });
  }

  // Find and update the order
  const order = orders.find(o => o.customerEmail === tokenData.email && !o.emailVerified);
  
  if (!order) {
    return res.status(404).json({ message: 'Order not found or already verified' });
  }

  order.emailVerified = true;
  order.emailVerifiedAt = new Date().toISOString();
  delete verificationTokens[token];

  res.json({
    message: 'Email verified successfully!',
    order
  });
});

// ADMIN ROUTES

// Add new product
app.post('/api/admin/products', (req, res) => {
  const { name, price, description } = req.body;

  if (!name || !price || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const newProduct = {
    id: uuidv4(),
    name,
    price: parseFloat(price),
    description,
    image: `https://via.placeholder.com/200?text=${encodeURIComponent(name)}`
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

// Update product
app.put('/api/admin/products/:id', (req, res) => {
  const { name, price, description } = req.body;
  const product = products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (name) product.name = name;
  if (price) product.price = parseFloat(price);
  if (description) product.description = description;

  res.json(product);
});

// Delete product
app.delete('/api/admin/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const deletedProduct = products.splice(index, 1);
  res.json(deletedProduct[0]);
});

// Get all orders (admin view)
app.get('/api/admin/orders', (req, res) => {
  res.json(orders);
});

// Get order statistics
app.get('/api/admin/stats', (req, res) => {
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const totalProducts = products.length;
  const totalCustomers = new Set(orders.map(o => o.customerEmail)).size;
  const verifiedEmails = orders.filter(o => o.emailVerified).length;
  const unverifiedEmails = orders.filter(o => !o.emailVerified).length;

  res.json({
    totalOrders,
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalProducts,
    totalCustomers,
    verifiedEmails,
    unverifiedEmails,
    orders
  });
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for SPA
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
