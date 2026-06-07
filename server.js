const express = require('express');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DB_FILE = 'database.json';

// Povolení CORS a nastavení limitu pro fotky (base64)
app.use(cors());
app.use(express.json({ limit: '50mb' })); 

// Funkce pro čtení databáze
const readDB = () => {
    if (!fs.existsSync(DB_FILE)) return {};
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        return {};
    }
};

// GET: Všechny záznamy
app.get('/api/entries', (req, res) => {
    res.json(readDB());
});

// GET: Jeden konkrétní den
app.get('/api/entries/:date', (req, res) => {
    const db = readDB();
    if (db[req.params.date]) {
        res.json(db[req.params.date]);
    } else {
        res.status(404).json({ error: 'Nenalezeno' });
    }
});

// PUT: Uložení nebo přepsání záznamu pro konkrétní den
app.put('/api/entries/:date', (req, res) => {
    const db = readDB();
    
    // Uložíme data, která přišla z frontendu
    db[req.params.date] = req.body;
    
    // Zapíšeme do souboru database.json
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
        res.json({ success: true, message: 'Záznam pro den ' + req.params.date + ' byl uložen.' });
    } catch (err) {
        res.status(500).json({ error: 'Chyba při zápisu do souboru' });
    }
});

// Spuštění serveru
app.listen(PORT, () => {
    console.log(`Server běží na http://localhost:${PORT}`);
});