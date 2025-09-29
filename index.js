const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;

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
        const data = await fs.promises.readFile(path.join(__dirname, 'data.txt'), 'utf-8');
        res.send(data);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read file' });
    }
});

app.get('/chain', (req, res) => {
    const steps = [];
    
    console.log('Starting chained operations...');
    
    simulateDelay(1000)
        .then(() => {
            steps.push('Login complete');
            return simulateDelay(1500);
        })
        .then(() => {
            steps.push('Fetched user data');
            return simulateDelay(1200);
        })
        .then(() => {
            steps.push('Rendered UI');
            return simulateDelay(800);
        })
        .then(() => {
            res.json({ steps: steps });
        })
        .catch(err => {
            console.error('Error in chain:', err);
            res.status(500).json({ error: 'Failed in chained operations' });
        });
});

// Start the server
app.listen(port, async () => {
    console.log(`Server is running at http://localhost:${port}`);
    console.log('Available endpoints: /callback, /promise, /async, /file, /chain');
});
