const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { generateRandomPrice } = require("./utils/priceGenerator");
const config = require("./config");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

// Mock data for supported tickers
const supportedTickers = ["AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "META", "NVDA", "AMD", "INTC", "ORCL"];
let prices = {};
supportedTickers.forEach(ticker => {
  prices[ticker] = 100 + Math.random() * 100; // Initial random prices
});

// Store subscriptions and authenticated users
const subscriptions = new Map();
const authenticatedUsers = new Map(); // Track authenticated users

// Function to validate Gmail addresses
function validateGmail(email) {
  return typeof email === 'string' && email.endsWith('@gmail.com') && email.length > 10;
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Only send supported tickers to authenticated users
  // For unauthenticated users, we won't send this data

  // Handle login
  socket.on("login", (email) => {
    if (!email || !validateGmail(email)) {
      socket.emit("loginError", "Email must be a valid Gmail address (@gmail.com)");
      return;
    }
    
    console.log("User logged in:", email);
    // Mark user as authenticated
    authenticatedUsers.set(socket.id, { email, loginTime: Date.now() });
    
    // Send supported tickers only after successful login
    socket.emit("supported", supportedTickers);
    socket.emit("loginSuccess", "Authentication successful");
  });

  // Handle subscription - only for authenticated users
  socket.on("subscribe", (ticker) => {
    // Check if user is authenticated
    if (!authenticatedUsers.has(socket.id)) {
      socket.emit("authError", "You must be logged in to subscribe to stocks");
      return;
    }
    
    if (!supportedTickers.includes(ticker)) return;
    
    if (!subscriptions.has(socket.id)) {
      subscriptions.set(socket.id, new Set());
    }
    subscriptions.get(socket.id).add(ticker);
    console.log(`Client ${socket.id} subscribed to ${ticker}`);
  });

  // Handle unsubscription - only for authenticated users
  socket.on("unsubscribe", (ticker) => {
    // Check if user is authenticated
    if (!authenticatedUsers.has(socket.id)) {
      socket.emit("authError", "You must be logged in to unsubscribe from stocks");
      return;
    }
    
    if (subscriptions.has(socket.id)) {
      subscriptions.get(socket.id).delete(ticker);
      console.log(`Client ${socket.id} unsubscribed from ${ticker}`);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    subscriptions.delete(socket.id);
    authenticatedUsers.delete(socket.id);
  });
});

// Broadcast price updates for all tickers (only to authenticated users)
setInterval(() => {
  supportedTickers.forEach(ticker => {
    // Update price
    prices[ticker] = generateRandomPrice(prices[ticker]);
    
    // Send to all authenticated sockets subscribed to this ticker
    subscriptions.forEach((tickers, socketId) => {
      // Check if the user is authenticated before sending updates
      if (authenticatedUsers.has(socketId) && tickers.has(ticker)) {
        const socket = io.sockets.sockets.get(socketId);
        if (socket) {
          socket.emit("price", { ticker, price: prices[ticker] });
        }
      }
    });
  });
}, config.UPDATE_INTERVAL);

server.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
});