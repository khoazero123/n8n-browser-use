import {
	getRelayHostKey,
	isAllowedPageOrigin,
	isAllowedRelayUrl,
	isLocalhostRelay,
} from './relayAllowlist';

describe('isAllowedRelayUrl', () => {
	it('allows any hostname over wss', () => {
		expect(isAllowedRelayUrl('wss://acme.app.n8n.cloud/browser-use/extension/s?token=t')).toBe(
			true,
		);
		expect(isAllowedRelayUrl('wss://n8n.megavn.net/browser-use/extension/s?token=t')).toBe(true);
		expect(isAllowedRelayUrl('wss://demo.n8n.nz/browser-use/extension/s')).toBe(true);
		expect(isAllowedRelayUrl('wss://evil.example.com/x')).toBe(true);
	});

	it('allows localhost relays for local development', () => {
		expect(isAllowedRelayUrl('ws://localhost:5680/browser-use/cdp/s')).toBe(true);
		// Plaintext is loopback-only, so a stored approval can't be spent over one.
		expect(isAllowedRelayUrl('ws://acme.app.n8n.cloud/x')).toBe(false);
		expect(isAllowedRelayUrl('ws://evil.example.com/x')).toBe(false);
		expect(isAllowedRelayUrl('ws://127.0.0.1:5680/x')).toBe(true);
		expect(isAllowedRelayUrl('ws://[::1]:5680/x')).toBe(true);
	});

	it('rejects non-websocket schemes', () => {
		expect(isAllowedRelayUrl('https://acme.app.n8n.cloud/x')).toBe(false);
		expect(isAllowedRelayUrl('http://localhost:5680/x')).toBe(false);
	});

	it('rejects malformed or empty input', () => {
		expect(isAllowedRelayUrl('not a url')).toBe(false);
		expect(isAllowedRelayUrl('')).toBe(false);
		expect(isAllowedRelayUrl(null)).toBe(false);
		expect(isAllowedRelayUrl(undefined)).toBe(false);
	});
});

describe('isAllowedPageOrigin', () => {
	it('allows any hostname over https', () => {
		expect(isAllowedPageOrigin('https://acme.app.n8n.cloud')).toBe(true);
		expect(isAllowedPageOrigin('https://n8n.megavn.net')).toBe(true);
		expect(isAllowedPageOrigin('https://demo.n8n.nz')).toBe(true);
		expect(isAllowedPageOrigin('https://evil.example.com')).toBe(true);
	});

	it('allows local origins over http and https', () => {
		expect(isAllowedPageOrigin('http://localhost:5678')).toBe(true);
		expect(isAllowedPageOrigin('https://localhost:5678')).toBe(true);
		expect(isAllowedPageOrigin('http://127.0.0.1:5678')).toBe(true);
	});

	it('rejects non-local hosts over plain http', () => {
		expect(isAllowedPageOrigin('http://n8n.megavn.net')).toBe(false);
		expect(isAllowedPageOrigin('http://acme.app.n8n.cloud')).toBe(false);
		expect(isAllowedPageOrigin('http://evil.example.com')).toBe(false);
	});

	it('rejects malformed or empty input', () => {
		expect(isAllowedPageOrigin('not a url')).toBe(false);
		expect(isAllowedPageOrigin('')).toBe(false);
		expect(isAllowedPageOrigin(null)).toBe(false);
		expect(isAllowedPageOrigin(undefined)).toBe(false);
	});
});

describe('isLocalhostRelay', () => {
	it('is true only for local hosts', () => {
		expect(isLocalhostRelay('ws://localhost:5680/x')).toBe(true);
		expect(isLocalhostRelay('ws://127.0.0.1:5680/x')).toBe(true);
		expect(isLocalhostRelay('ws://[::1]:5680/x')).toBe(true);
		expect(isLocalhostRelay('wss://acme.app.n8n.cloud/x')).toBe(false);
		expect(isLocalhostRelay(null)).toBe(false);
	});
});

describe('getRelayHostKey', () => {
	it('keeps the port so two local instances stay distinct', () => {
		expect(getRelayHostKey('ws://localhost:5678/x')).toBe('localhost:5678');
		expect(getRelayHostKey('ws://localhost:5679/x')).toBe('localhost:5679');
	});

	it('omits the port when it is the default for the protocol', () => {
		expect(getRelayHostKey('wss://acme.app.n8n.cloud/x')).toBe('acme.app.n8n.cloud');
		expect(getRelayHostKey('wss://acme.app.n8n.cloud:443/x')).toBe('acme.app.n8n.cloud');
	});

	it('returns null for malformed or empty input', () => {
		expect(getRelayHostKey('not a url')).toBeNull();
		expect(getRelayHostKey(null)).toBeNull();
		expect(getRelayHostKey(undefined)).toBeNull();
	});
});
