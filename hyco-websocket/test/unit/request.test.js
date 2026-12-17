// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const { once } = require('events');
const useTestServer = require('../shared/test-server');
const fixture = useTestServer();

test.each(['accept', 'reject'])('a request can only be resolved once after %s', async (action) => {
    const { client, request } = await fixture.openRequest();
    const result = once(client, action === 'accept' ? 'connect' : 'connectFailed');
    if (action === 'accept') {
        request.accept('test');
    } else {
        request.reject();
    }

    expect(() => request.accept('test')).toThrow(/only be accepted or rejected one time/);
    expect(() => request.reject()).toThrow(/only be accepted or rejected one time/);
    await result;
});

test('a mismatched subprotocol fails the handshake', async () => {
    const { client, request } = await fixture.openRequest();
    const failed = once(client, 'connectFailed');
    expect(() => request.accept('other')).toThrow('Specified protocol was not requested');
    await failed;
});
