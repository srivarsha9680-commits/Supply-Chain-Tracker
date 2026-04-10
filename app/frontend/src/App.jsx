import { useState } from 'react';
import axios from 'axios';

const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';

function App() {
    const [productId, setProductId] = useState('');
    const [name, setName] = useState('');
    const [origin, setOrigin] = useState('');
    const [owner, setOwner] = useState('');
    const [status, setStatus] = useState('DISTRIBUTOR');
    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState('');

    const register = async () => {
        try {
            const res = await axios.post(`${apiBase}/products`, { productId, name, origin, owner });
            setMessage(`Registered: ${res.data.productId}`);
        } catch (err) {
            setMessage(err.response?.data?.message ?? err.message);
        }
    };

    const transfer = async () => {
        try {
            const res = await axios.post(`${apiBase}/products/${productId}/transfer`, { newOwner: owner, newStatus: status });
            setMessage(`Transferred to ${res.data.owner}`);
        } catch (err) {
            setMessage(err.response?.data?.message ?? err.message);
        }
    };

    const getHistory = async () => {
        try {
            const res = await axios.get(`${apiBase}/products/${productId}/history`);
            setHistory(res.data);
            setMessage('History loaded');
        } catch (err) {
            setMessage(err.response?.data?.message ?? err.message);
        }
    };

    return (
        <div className="app-shell">
            <header className="topbar">
                <h1>Supply Chain Tracker</h1>
                <p>Hyperledger Fabric chaincode demo frontend (requires backend gateway integration).</p>
                <span className="status-pill">Backend API: {apiBase}</span>
            </header>
            <section className="card">
                <h2>Register Product</h2>
                <div className="form-row"> <input placeholder="Product ID" value={productId} onChange={(e) => setProductId(e.target.value)} /> </div>
                <div className="form-row"> <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /> </div>
                <div className="form-row"> <input placeholder="Origin" value={origin} onChange={(e) => setOrigin(e.target.value)} /> </div>
                <div className="form-row"> <input placeholder="Initial Owner" value={owner} onChange={(e) => setOwner(e.target.value)} /> </div>
                <button className="primary" onClick={register}>Register</button>
            </section>

            <section className="card">
                <h2>Transfer Ownership</h2>
                <div className="form-row"><input placeholder="Product ID" value={productId} onChange={(e) => setProductId(e.target.value)} /></div>
                <div className="form-row"><input placeholder="New Owner" value={owner} onChange={(e) => setOwner(e.target.value)} /></div>
                <div className="form-row"><select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="DISTRIBUTOR">DISTRIBUTOR</option>
                    <option value="IN_TRANSIT">IN_TRANSIT</option>
                    <option value="RETAILER">RETAILER</option>
                    <option value="SOLD">SOLD</option>
                </select></div>
                <button className="secondary" onClick={transfer}>Transfer</button>
            </section>

            <section className="card">
                <h2>Transaction History</h2>
                <div className="form-row"><input placeholder="Product ID" value={productId} onChange={(e) => setProductId(e.target.value)} /></div>
                <button className="tertiary" onClick={getHistory}>Get History</button>
                <div className="history-panel"><pre>{JSON.stringify(history, null, 2)}</pre></div>
            </section>

            <div className="message">{message}</div>
        </div>
    );
}

export default App;
