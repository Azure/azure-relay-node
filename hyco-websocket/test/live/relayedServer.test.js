// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const { once } = require('events');
const WebSocket = require('../..');

const { RELAY_NAMESPACE, RELAY_PATH, RELAY_KEYRULE, RELAY_KEY } = process.env;
const liveTest = RELAY_NAMESPACE && RELAY_PATH && RELAY_KEYRULE && RELAY_KEY ? test : test.skip;

liveTest('closing a connected Relay listener completes without reconnecting', async () => {
    const uri = WebSocket.createRelayListenUri(RELAY_NAMESPACE, RELAY_PATH);
    const server = new WebSocket.relayedServer({
        server: uri,
        token: () => WebSocket.createRelayToken(uri, RELAY_KEYRULE, RELAY_KEY)
    });
    await once(server, 'listening');

    const closed = once(server, 'close');
    server.close();
    const [listener] = await closed;
    expect(listener).toBe(server);
    expect(server.controlChannel).toBeNull();
}, 30000);
