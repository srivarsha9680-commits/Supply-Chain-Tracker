# Supply Chain Tracker

Enterprise-grade supply chain tracking prototype using Hyperledger Fabric, Node.js chaincode, and React frontend.

## Components

- `chaincode/` - Hyperledger Fabric chaincode implementation
- `backend/` - Express API gateway to Fabric network
- `app/frontend/` - React UI client

## Quick Start

1. Install Fabric test network dependencies and start network (fabric-samples/test-network):
   - `./network.sh up createChannel -c mychannel -s couchdb`
   - `./network.sh deployCC -ccn supplychain -ccp ../../Supply Chain Tracker/chaincode -ccl node`

2. Prepare wallet and connection profile:
   - Copy `connection-org1.json` to `fabric/connection.json`
   - Enroll `appUser` into `backend/wallet` (Fabric sample script)

3. Start backend:
   ```bash
   cd backend
   npm install
   npm start
   ```

4. Start frontend:
   ```bash
   cd app/frontend
   npm install
   npm run dev
   ```

## Chaincode API

- `registerProduct(productId, origin, name, owner)`
- `transferOwnership(productId, newOwner, newStatus)`
- `readProduct(productId)`
- `queryHistory(productId)`

## Notes

- Role-based access should be enforced via client logic and Fabric IAM policies.
- This repo provides skeleton code and integration path; adapt to your enterprise deployment.
