const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");
const multer = require('multer');
const upload = multer({ dest: 'temp-uploads/' });

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static("public")); // for index.html
app.use("/gallery-data", express.static("gallery-data")); // serve uploaded files

// User data file
const usersFile = "users.json";

// Create users.json if not exists
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, JSON.stringify({}, null, 2));
}

// =======================
// Signup Route
// =======================
app.post("/signup", (req, res) => {
  const { username, password } = req.body;
  let users = {};

  try {
    if (fs.existsSync(usersFile)) {
      users = JSON.parse(fs.readFileSync(usersFile));
    }

    if (users[username]) {
      return res.status(409).json({ message: "User already exists" });
    }

    users[username] = { password };
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    return res.status(200).json({ message: "Signup successful" });

  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Server error during signup" });
  }
    const userGalleryPath = path.join(__dirname, 'gallery-data', username);
    if (!fs.existsSync(userGalleryPath)) {
    fs.mkdirSync(userGalleryPath, { recursive: true });
}
});

// =======================
// Login Route
// =======================
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  let users = {};

  try {
    if (fs.existsSync(usersFile)) {
      users = JSON.parse(fs.readFileSync(usersFile));
    }

    if (users[username] && users[username].password === password) {
      return res.status(200).json({ message: "Login successful", redirect: "/gallery.html" });
    } else {
      return res.status(401).json({ message: "Invalid credentials" });
    }

  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
});

app.post('/upload', upload.single('file'), (req, res) => {
  const username = req.session.username;
  if (!username) return res.status(401).send('Unauthorized');

  const userPath = path.join(__dirname, 'gallery-data', username);

  // Ensure user directory exists
  if (!fs.existsSync(userPath)) {
    fs.mkdirSync(userPath, { recursive: true });
  }

  const destPath = path.join(userPath, req.file.originalname);

  fs.rename(req.file.path, destPath, (err) => {
    if (err) return res.status(500).send('Upload failed');
    res.redirect('/gallery.html');
  });
});


// =======================
// API: List Uploaded Files
// =======================
app.get("/api/gallery", (req, res) => {
  fs.readdir("./gallery-data", (err, files) => {
    if (err) {
      console.error("Gallery read error:", err);
      return res.status(500).json({ error: "Failed to load files" });
    }

    res.json(files.filter(file => !file.startsWith("."))); // hide hidden files
  });
});

// =======================
// Start Server
// =======================
app.listen(PORT, () => {
  console.log(`App running on http://localhost:${PORT}`);
});
