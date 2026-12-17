// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT license.

'use strict';

const EventEmitter = require('events');
const WebSocket = require('../..');

describe('Relay control channel', () => {
    let connect;
    let channel;
    let server;

    beforeEach(() => {
        jest.useFakeTimers();
        connect = jest.spyOn(WebSocket.client.prototype, 'connect').mockImplementation(() => {});
        channel = new EventEmitter();
        channel.close = jest.fn(() => channel.emit('close'));
        server = new WebSocket.relayedServer({ server: 'wss://example.invalid/', token: () => 'token' });
    });

    afterEach(() => {
        jest.restoreAllMocks();
        jest.useRealTimers();
    });

    test('closing the listener releases the channel without reconnecting', () => {
        const closed = jest.fn();
        server.on('close', closed);
        connect.mock.instances[0].emit('connect', channel);

        server.close();

        expect(channel.close).toHaveBeenCalledTimes(1);
        expect(closed).toHaveBeenCalledWith(server);
        expect(server.controlChannel).toBeNull();
        expect(connect).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('an error followed by an unexpected close reconnects only once', () => {
        const error = new Error('connection lost');
        const onError = jest.fn();
        server.on('error', onError);
        connect.mock.instances[0].emit('connect', channel);

        channel.emit('error', error);
        channel.emit('close');

        expect(onError).toHaveBeenCalledWith(error);
        expect(connect).toHaveBeenCalledTimes(2);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('a connection that finishes after shutdown is closed immediately', () => {
        const listening = jest.fn();
        server.on('listening', listening);
        server.close();
        connect.mock.instances[0].emit('connect', channel);

        expect(listening).not.toHaveBeenCalled();
        expect(channel.close).toHaveBeenCalledTimes(1);
        expect(connect).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);
    });
});
