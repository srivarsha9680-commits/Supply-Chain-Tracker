# Supply Chain Tracker Chaincode

Hyperledger Fabric Node.js chaincode for product lifecycle tracking.

## Features
- Product registration (ID, origin, timestamp)
- Ownership transfer status updates
- Role-based status transitions
- Transaction history via getHistoryForKey

## Install

```bash
cd chaincode
npm install
```

## Deploy

Use Fabric test-network from fabric-samples to deploy this chaincode to a channel and invoke from client application.
