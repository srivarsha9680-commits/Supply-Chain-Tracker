/*
 * SPDX-License-Identifier: Apache-2.0
 */
'use strict';

const { Contract } = require('fabric-contract-api');

class SupplyChainContract extends Contract {

    async initLedger(ctx) {
        console.info('=== Initialize Ledger ===');
        const items = [];
        for (const item of items) {
            item.docType = 'product';
            await ctx.stub.putState(item.productId, Buffer.from(JSON.stringify(item)));
            console.info('Added <--> ', item);
        }
    }

    async registerProduct(ctx, productId, origin, name, owner) {
        const exists = await this.productExists(ctx, productId);
        if (exists) {
            throw new Error(`Product ${productId} already exists`);
        }

        const product = {
            productId,
            name,
            origin,
            owner,
            status: 'MANUFACTURED',
            roles: ['MANUFACTURER', 'DISTRIBUTOR', 'RETAILER'],
            timestamp: new Date().toISOString(),
            history: [{
                timestamp: new Date().toISOString(),
                action: 'REGISTERED',
                actor: owner,
                status: 'MANUFACTURED'
            }]
        };

        await ctx.stub.putState(productId, Buffer.from(JSON.stringify(product)));
        return JSON.stringify(product);
    }

    async transferOwnership(ctx, productId, newOwner, newStatus) {
        const productJSON = await ctx.stub.getState(productId);
        if (!productJSON || productJSON.length === 0) {
            throw new Error(`Product ${productId} does not exist`);
        }
        const product = JSON.parse(productJSON.toString());

        const validStatuses = ['DISTRIBUTOR', 'IN_TRANSIT', 'RETAILER', 'SOLD'];
        if (!validStatuses.includes(newStatus)) {
            throw new Error(`Status ${newStatus} is invalid`);
        }

        const timestamp = new Date().toISOString();
        product.owner = newOwner;
        product.status = newStatus;
        product.history.push({
            timestamp,
            action: 'TRANSFERRED',
            actor: newOwner,
            status: newStatus
        });

        await ctx.stub.putState(productId, Buffer.from(JSON.stringify(product)));
        return JSON.stringify(product);
    }

    async readProduct(ctx, productId) {
        const productJSON = await ctx.stub.getState(productId);
        if (!productJSON || productJSON.length === 0) {
            throw new Error(`Product ${productId} does not exist`);
        }
        return productJSON.toString();
    }

    async productExists(ctx, productId) {
        const productJSON = await ctx.stub.getState(productId);
        return productJSON && productJSON.length > 0;
    }

    async queryHistory(ctx, productId) {
        const iterator = await ctx.stub.getHistoryForKey(productId);
        const allResults = [];
        let res = await iterator.next();
        while (!res.done) {
            const tx = res.value;
            const record = {
                txId: tx.txId,
                timestamp: tx.timestamp,
                isDelete: tx.isDelete,
                value: tx.value.toString('utf8')
            };
            allResults.push(record);
            res = await iterator.next();
        }
        await iterator.close();
        return JSON.stringify(allResults);
    }

}

module.exports = SupplyChainContract;
