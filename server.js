const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static('.'));

app.post('/save-movies', async (req, res) => {
    try {
        await fs.writeFile(
            path.join(__dirname, 'data', 'movies.json'),
            JSON.stringify(req.body, null, 2)
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Error saving file:', error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = 8000;
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});