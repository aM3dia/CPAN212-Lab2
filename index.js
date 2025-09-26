const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// middleware to parse JSON bodies
app.use(express.json());

// Use `setTimeout` to simulate an API call that returns your data {id: value, name: name} after 1 second
function fetchData(callback) {
    setTimeout(() => {
        // Simulate random error (10% chance)
        if (Math.random() < 0.1) {
            callback(new Error('Callback error occurred'));
        } else {
            callback(null, { id: '01', name: 'Anupa Ragoonanan' });
        }
    }, 1000);
}

// Wrap the same logic in a Promise
function fetchDataWithPromise() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.1) {
                reject(new Error('Promise rejection occurred'));
            } else {
                resolve({ id: '01', name: 'Anupa Ragoonanan' });
            }
        }, 1000);
    });
}

// Rewrite it using `async/await`
async function fetchDataAsync() {
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (Math.random() < 0.1) {
        throw new Error('Async function error');
    }
    return { id: '01', name: 'Anupa Ragoonanan' };
}

// use `fs.promises` to read a file asynchronously
const readFileAsync = async (filePath) => {
    try {
        const data = await fs.promises.readFile(filePath, 'utf-8');
        return data;
    } catch (err) {
        throw new Error('File read error');
    }
};

// `simulateDelay` function that returns a Promise that resolves after a given number of milliseconds
function simulateDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Example usage of `simulateDelay`
simulateDelay(2000).then(() => {
    console.log('2 seconds have passed');
});

// endpoint error handling for /callback, /promise, /async, /file, /chain
app.get('/', async (req, res) => {
    try {
        const data = await fetchDataAsync();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

app.get('/callback', (req, res) => {
    fetchData((err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch data' });
        }
        res.json(data);
    });
});

app.get('/promise', (req, res) => {
    fetchDataWithPromise()
        .then(data => res.json(data))
        .catch(err => res.status(500).json({ error: 'Failed to fetch data' }));
});

app.get('/async', async (req, res) => {
    try {
        const data = await fetchDataAsync();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

app.get('/file', async (req, res) => {
    try {
        // FIX: Use fs.promises.readFile instead of fs.readFile
        const data = await fs.promises.readFile(path.join(__dirname, 'data.txt'), 'utf-8');
        res.send(data);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read file' });
    }
});

app.get('/chain', (req, res) => {
    fetchDataWithPromise()
        .then(data => {
            return fs.promises.readFile(path.join(__dirname, 'data.txt'), 'utf-8')
                .then(fileData => ({ ...data, fileData }));
        })
        .then(result => res.json(result))
        .catch(err => res.status(500).json({ error: 'Failed to fetch data or read file' }));
});

app.get('/delay', async (req, res) => {
    try {
        await simulateDelay(2000);
        res.json({ message: 'Response after 2 seconds delay' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to simulate delay' });
    }
});

// Start the server
app.listen(port, async () => {
    console.log(`Server is running on ${port}`);
    console.log('Available endpoints: /callback, /promise, /async, /file, /chain, /delay');
});
