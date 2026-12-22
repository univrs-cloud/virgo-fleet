import { Server } from 'socket.io';
import * as trustedProxy from './utils/trusted_proxy.js';

let io = null;

const isSameOrigin = (request) => {
	const origin = request?.headers?.origin;
	if (!origin) {
		return true;
	}

	const forwarded = (trustedProxy.isFromTrustedProxy(request.socket?.remoteAddress) ? request.headers['x-forwarded-host'] : undefined);
	const host = (forwarded || request.headers.host || '').split(',')[0].trim();
	if (!host) {
		return false;
	}

	try {
		return new URL(origin).host === host;
	} catch (error) {
		return false;
	}
};

const guardListeners = (socket, next) => {
	const addListener = socket.on.bind(socket);
	socket.on = (event, listener) => {
		const guarded = async (...args) => {
			try {
				await listener.apply(socket, args);
			} catch (error) {
				console.error(`[socket] ${event} failed on ${socket.nsp.name}: ${error?.message}`);
			}
		};
		guarded.listener = listener;
		return addListener(event, guarded);
	};
	next();
};

const initializeSocket = (server) => {
	if (io) {
		throw new Error('Socket.IO already initialized');
	}
	
	io = new Server(server, {
		path: '/api',
		maxHttpBufferSize: 4 * 1024 * 1024,
		cleanupEmptyChildNamespaces: true,
		allowRequest: (request, callback) => { callback(null, isSameOrigin(request)); }
	});
	io.on('new_namespace', (namespace) => { namespace.use(guardListeners); });

	return io;
};

const getIO = () => {
	if (!io) {
		throw new Error('Socket.IO not initialized. Call initializeSocket first.');
	}
	return io;
};

export {
	initializeSocket,
	getIO
};
