// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const WebSocket = require('../..');

test('serializes an empty masked ping frame', () => {
    const frame = new WebSocket.frame(Buffer.alloc(4), Buffer.alloc(10), {});
    frame.fin = true;
    frame.mask = true;
    frame.opcode = 0x09;
    expect(frame.toBuffer(true)).toEqual(Buffer.from('898000000000', 'hex'));
});
