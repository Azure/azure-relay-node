// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const { once } = require('events');
const useTestServer = require('../shared/test-server');
const fixture = useTestServer();

test('dropping TCP before accept closes the server connection abnormally', async () => {
    const { client, request } = await fixture.openRequest();
    const clientConnected = jest.fn();
    const serverConnected = jest.fn();
    client.on('connect', clientConnected);
    fixture.server.on('connect', serverConnected);

    const disconnected = once(request.socket, 'end');
    client.abort();
    await disconnected;

    const connection = request.accept('test');
    expect(serverConnected).toHaveBeenCalledWith(connection);
    await expect(once(connection, 'close')).resolves.toEqual([
        1006, 'TCP connection lost before handshake completed.'
    ]);
    expect(clientConnected).not.toHaveBeenCalled();
});
