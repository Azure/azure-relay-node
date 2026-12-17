// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const { once } = require('events');
const useTestServer = require('../shared/test-server');
const fixture = useTestServer();

test('connection.send accepts a number and delivers it as text', async () => {
    const { client, request } = await fixture.openRequest();
    const connected = once(client, 'connect');
    const received = once(request.accept('test'), 'message');
    const [connection] = await connected;
    connection.send(12345);
    const [message] = await received;
    expect(message.utf8Data).toBe('12345');
});
