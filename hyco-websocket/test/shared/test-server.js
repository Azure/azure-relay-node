// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const http = require('http');
const { once } = require('events');
const WebSocket = require('../..');

module.exports = function useTestServer() {
    let httpServer;
    const fixture = {
        async openRequest() {
            const client = new WebSocket.client();
            const pending = once(fixture.server, 'request');
            client.connect(fixture.url, 'test');
            const [request] = await pending;
            return { client, request };
        }
    };

    beforeEach(async () => {
        httpServer = http.createServer();
        fixture.server = new WebSocket.server({ httpServer });
        httpServer.listen(0, '127.0.0.1');
        await once(httpServer, 'listening');
        fixture.url = `ws://127.0.0.1:${httpServer.address().port}/`;
    });

    afterEach(async () => {
        fixture.server.shutDown();
        const closed = once(httpServer, 'close');
        httpServer.close();
        await closed;
    });

    return fixture;
};
