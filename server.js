// server.js
import express from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

// Secret key for JWT (in real apps, store it securely in .env)
const SECRET_KEY = process.env.JWT_SECRET || "mysecretkey";

// Dummy user (for demonstration)
const user = {
  id: 1,
  username: "admin",
  password: "1234"
};

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Basic validation
  if (username === user.username && password === user.password) {
    // Create JWT token
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ message: "Login successful", token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Expect "Bearer <token>"

  if (!token) {
    return res.status(403).json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded; // attach decoded data to request
    next(); // move to next route
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

app.get("/protected", verifyToken, (req, res) => {
  res.json({
    message: "Welcome to the protected route!",
    user: req.user,
  });
});

 
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
