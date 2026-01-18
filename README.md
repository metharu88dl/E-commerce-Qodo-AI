# E-Commerce Application

A simple, fully functional e-commerce application built with Node.js Express backend and HTML/Vanilla JavaScript frontend.

## Features

- ✅ Browse products
- ✅ Add products to cart
- ✅ Manage cart (increase/decrease quantity, remove items)
- ✅ Place orders with customer information
- ✅ Order confirmation
- ✅ Simple and clean UI

## Installation

```bash
npm install
```

## Running the Application

```bash
npm start
```

The server will run on `http://localhost:5000`

## Project Structure

```
├── server.js           # Express server with API endpoints
├── package.json        # Dependencies
├── public/
│   └── index.html      # Frontend application (HTML + CSS + JavaScript)
└── README.md          # This file
```

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order

## Sample Products

The app comes pre-loaded with 5 sample products:
1. Laptop - $999.99
2. Mouse - $29.99
3. Keyboard - $79.99
4. Monitor - $299.99
5. Headphones - $149.99

## Technologies Used

- **Backend**: Node.js, Express, CORS, UUID
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: In-memory (products and orders stored in memory)

## How to Use

1. Browse the products on the Products page
2. Click "Add" to add items to your cart
3. Click the cart icon or "Cart" tab to view your cart
4. Adjust quantities or remove items as needed
5. Click "Checkout" tab and fill in your information
6. Click "Place Order" to complete your purchase
