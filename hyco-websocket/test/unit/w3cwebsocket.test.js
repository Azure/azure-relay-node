// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const WebSocket = require('../..');
const useTestServer = require('../shared/test-server');
const fixture = useTestServer();

test.each(['onmessage', 'addEventListener'])('W3C events arrive in order using %s', async (style) => {
    fixture.server.once('request', (request) => {
        const connection = request.accept();
        connection.on('message', (message) => connection.sendUTF(message.utf8Data));
    });

    const socket = new WebSocket.w3cwebsocket(fixture.url);
    const events = [];
    const on = (name, handler) => {
        if (style === 'addEventListener') {
            socket.addEventListener(name, handler);
        } else {
            socket['on' + name] = handler;
        }
    };

    await new Promise((resolve, reject) => {
        on('error', () => reject(new Error('Unexpected WebSocket error')));
        on('open', () => {
            events.push('open');
            socket.send('echo');
        });
        on('message', (event) => {
            events.push(event.data);
            socket.close();
        });
        if (style === 'addEventListener') {
            on('close', () => events.push('first close listener'));
        }
        on('close', () => {
            events.push('close');
            resolve();
        });
    });

    expect(events).toEqual(style === 'addEventListener'
        ? ['open', 'echo', 'first close listener', 'close']
        : ['open', 'echo', 'close']);
});
