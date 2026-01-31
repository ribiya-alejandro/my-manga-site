const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express(); 
const cors = require('cors');
app.use(cors()); // This allows Netlify to talk to your Render server
// 1. Setup Folders & Database
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');
let globalMangaList = []; 

if (fs.existsSync('./database.json')) {
    globalMangaList = JSON.parse(fs.readFileSync('./database.json'));
}

function saveData() {
    fs.writeFileSync('./database.json', JSON.stringify(globalMangaList, null, 2));
}

// 2. Storage Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// 3. Middlewares
app.use(express.static(__dirname));
app.use('/uploads', express.static('uploads')); 

// 4. ROUTE 1: NEW UPLOAD
app.post('/upload-chapter', upload.array('chapterPages', 50), (req, res) => {
    if (!req.files || req.files.length === 0) return res.status(400).send("No files uploaded!");

    const chapterData = {
        id: Date.now(),
        uploader: req.body.uploaderName || "Anonymous",
        title: req.body.mangaTitle,
        chapter: req.body.chapterNum,
       preview: `/uploads/${req.files[0].filename}`, // Use index 0
    pages: req.files.map(file => `/uploads/${file.filename}`)
    };

    globalMangaList.push(chapterData);
    saveData();
     res.redirect('https://your-manga-hub.netlify.app');
}); // <--- THIS BRACE MUST CLOSE BEFORE STARTING THE NEXT ROUTE

// 5. ROUTE 2: UPDATE EXISTING
app.post('/update-chapter', upload.array('chapterPages', 50), (req, res) => {
    const idToUpdate = req.query.id; 
    const index = globalMangaList.findIndex(m => m.id == idToUpdate);

    if (index !== -1) {
        const oldManga = globalMangaList[index];

        // Logic: Use new files if uploaded, otherwise keep old pages
        let newPages = oldManga.pages;
        let newPreview = oldManga.preview;

        if (req.files && req.files.length > 0) {
            newPages = req.files.map(file => `/uploads/${file.filename}`);
            newPreview = `/uploads/${req.files[0].filename}`;
        }

        globalMangaList[index] = {
            id: idToUpdate,
            uploader: req.body.uploaderName || oldManga.uploader,
            title: req.body.mangaTitle || oldManga.title,
            chapter: req.body.chapterNum || oldManga.chapter,
            preview: newPreview,
            pages: newPages
        };
        
        saveData(); 
        res.send('<h1>Manga Updated!</h1><a href="/feed.html">Back to Feed</a>');
    } else {
        res.status(404).send("Manga not found. (The server might have been restarted)");
    }
});
app.delete('/api/delete-manga/:id', (req, res) => {
    const idToDelete = req.params.id;
    const index = globalMangaList.findIndex(m => m.id == idToDelete);

    if (index !== -1) {
        globalMangaList.splice(index, 1);
        saveData(); // Save the updated list to database.json
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Manga not found" });
    }
});
// 6. GET DATA ROUTE
app.get('/api/mangas', (req, res) => {
    res.json(globalMangaList);
});

// 7. Start Server
app.listen(3000, () => console.log('--- MANGA SERVER STARTED AT http://localhost:3000 ---'));