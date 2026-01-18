const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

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

// Create order
app.post('/api/orders', (req, res) => {
  const { items, customerName, customerEmail } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'Order must contain items' });
  }

  const order = {
    id: uuidv4(),
    items,
    customerName,
    customerEmail,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  res.status(201).json(order);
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

  res.json({
    totalOrders,
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalProducts,
    totalCustomers,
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
