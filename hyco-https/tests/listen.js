// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const { once } = require('events');

// Use the same deadline as the live WebSocket tests, including Relay handshakes.
jest.setTimeout(30000);

let listener;

module.exports = function listen(server, done) {
    listener = server;
    server.once('error', (event) => done(event.error || event));
    server.listen();
};

// Wait for Relay to release this listener even if the test failed or timed out.
afterEach(async () => {
    if (listener) {
        const closed = once(listener, 'close');
        listener.close();
        listener = null;
        await closed;
    }
});
