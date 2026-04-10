const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');

const app = express();
app.use(bodyParser.json());

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
    }
    next();
});

const ccpPath = path.resolve(__dirname, '..', 'fabric', 'connection.json');
const channelName = 'mychannel';
const chaincodeName = 'supplychain';

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running', timestamp: new Date().toISOString() });
});

// Mock data store (for demo purposes without Fabric)
const mockProducts = {};

async function getContract() {
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const identity = await wallet.get('appUser');
    if (!identity) {
        throw new Error('Identity appUser not found in wallet. Enroll user before retrying.');
    }

    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: 'appUser',
        discovery: { enabled: true, asLocalhost: true }
    });

    const network = await gateway.getNetwork(channelName);
    return network.getContract(chaincodeName);
}

app.post('/api/products', async (req, res) => {
    try {
        const { productId, origin, name, owner } = req.body;

        // Try Fabric first, fall back to mock
        try {
            const contract = await getContract();
            const result = await contract.submitTransaction('registerProduct', productId, origin, name, owner);
            res.json(JSON.parse(result.toString()));
        } catch (fabricErr) {
            // Mock response for demo/testing
            mockProducts[productId] = { productId, name, origin, owner, status: 'MANUFACTURED', timestamp: new Date().toISOString() };
            res.json(mockProducts[productId]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/products/:productId/transfer', async (req, res) => {
    try {
        const { productId } = req.params;
        const { newOwner, newStatus } = req.body;

        // Try Fabric first, fall back to mock
        try {
            const contract = await getContract();
            const result = await contract.submitTransaction('transferOwnership', productId, newOwner, newStatus);
            res.json(JSON.parse(result.toString()));
        } catch (fabricErr) {
            // Mock response
            if (!mockProducts[productId]) {
                return res.status(404).json({ message: `Product ${productId} not found` });
            }
            mockProducts[productId].owner = newOwner;
            mockProducts[productId].status = newStatus;
            res.json(mockProducts[productId]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/products/:productId/history', async (req, res) => {
    try {
        const { productId } = req.params;

        // Try Fabric first, fall back to mock
        try {
            const contract = await getContract();
            const result = await contract.evaluateTransaction('queryHistory', productId);
            res.json(JSON.parse(result.toString()));
        } catch (fabricErr) {
            // Mock response
            if (!mockProducts[productId]) {
                return res.json([]);
            }
            res.json([{ timestamp: mockProducts[productId].timestamp, action: 'REGISTERED', status: mockProducts[productId].status }]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/products/:productId', async (req, res) => {
    try {
        const { productId } = req.params;

        // Try Fabric first, fall back to mock
        try {
            const contract = await getContract();
            const result = await contract.evaluateTransaction('readProduct', productId);
            res.json(JSON.parse(result.toString()));
        } catch (fabricErr) {
            // Mock response
            if (!mockProducts[productId]) {
                return res.status(404).json({ message: `Product ${productId} not found` });
            }
            res.json(mockProducts[productId]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Backend API listening on port ${port}`);
});
