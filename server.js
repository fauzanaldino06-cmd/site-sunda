const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

const PORT = process.env.PORT || 3000;
const IMAGES_DIR = path.join(__dirname, 'assets', 'images');
if(!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, {recursive:true});

const DB_FILE = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(DB_FILE);
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, name TEXT, email TEXT, message TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
  db.run(`CREATE TABLE IF NOT EXISTS images (id INTEGER PRIMARY KEY, filename TEXT, original_name TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
});

// serve static site files
app.use(express.static(path.join(__dirname)));

const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, IMAGES_DIR),
  filename: (req,file,cb)=>{
    const safe = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.\-_]/g,'-');
    cb(null, safe);
  }
});
const upload = multer({storage});

app.post('/api/contact', (req,res)=>{
  const {name, email, message} = req.body;
  if(!name || !email || !message) return res.status(400).json({error:'missing fields'});
  db.run(`INSERT INTO messages (name,email,message) VALUES (?,?,?)`, [name,email,message], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({ok:true, id:this.lastID});
  });
});

app.post('/api/upload', upload.array('images', 20), (req,res)=>{
  if(!req.files || req.files.length===0) return res.status(400).json({error:'no files uploaded'});
  const stmt = db.prepare(`INSERT INTO images (filename, original_name) VALUES (?,?)`);
  const saved = [];
  req.files.forEach(f=>{
    const rel = path.join('assets','images', path.basename(f.filename)).replace(/\\/g,'/');
    stmt.run(rel, f.originalname);
    saved.push({filename: rel, original: f.originalname});
  });
  stmt.finalize(err=>{
    if(err) return res.status(500).json({error:err.message});
    res.json({ok:true, files:saved});
  });
});

app.get('/api/images', (req,res)=>{
  db.all(`SELECT id, filename, original_name, created_at FROM images ORDER BY id DESC`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

app.get('/api/messages', (req,res)=>{
  db.all(`SELECT id,name,email,message,created_at FROM messages ORDER BY id DESC`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

app.listen(PORT, ()=>console.log(`Server running at http://localhost:${PORT}`));
