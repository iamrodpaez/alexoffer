// Core GoHighLevel / LeadConnector API v2 client.
// Zero dependencies — uses Node 18+ global fetch.
import { config, assertConfig } from './config.js';

export class GHLError extends Error {
  constructor(message, { status, body, url, method } = {}) {
    super(message);
    this.name = 'GHLError';
    this.status = status;
    this.body = body;
    this.url = url;
    this.method = method;
  }
}

export class GHLClient {
  /**
   * @param {object} opts
   * @param {string} [opts.pit]        Private Integration Token (pit-...)
   * @param {string} [opts.locationId] Sub-account / Location id
   * @param {string} [opts.version]    API Version header
   * @param {string} [opts.baseUrl]    API base URL
   */
  constructor(opts = {}) {
    this.pit = opts.pit ?? config.pit;
    this.locationId = opts.locationId ?? config.locationId;
    this.version = opts.version ?? config.version;
    this.baseUrl = (opts.baseUrl ?? config.baseUrl).replace(/\/+$/, '');
  }

  headers(extra = {}) {
    return {
      Authorization: `Bearer ${this.pit}`,
      Version: this.version,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...extra,
    };
  }

  /**
   * Low-level request. Returns { ok, status, data, raw, headers }.
   * Never throws on HTTP status by default — inspect `ok`. Pass
   * { throwOnError: true } to raise a GHLError on non-2xx.
   */
  async request(method, path, { query, body, headers, throwOnError = false } = {}) {
    const url = new URL(this.baseUrl + path);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v === undefined || v === null) continue;
        url.searchParams.set(k, String(v));
      }
    }

    let res, text;
    try {
      res = await fetch(url, {
        method,
        headers: this.headers(headers),
        body: body != null ? JSON.stringify(body) : undefined,
      });
      text = await res.text();
    } catch (err) {
      throw new GHLError(`Network error calling ${method} ${url.pathname}: ${err.message}`, {
        url: url.toString(),
        method,
      });
    }

    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text; // non-JSON response
    }

    const result = {
      ok: res.ok,
      status: res.status,
      data,
      raw: text,
      headers: Object.fromEntries(res.headers.entries()),
    };

    if (!res.ok && throwOnError) {
      const msg =
        (data && (data.message || data.error || (Array.isArray(data.message) && data.message.join('; ')))) ||
        `HTTP ${res.status}`;
      throw new GHLError(`${method} ${path} failed: ${msg}`, {
        status: res.status,
        body: data,
        url: url.toString(),
        method,
      });
    }
    return result;
  }

  get(path, opts) { return this.request('GET', path, opts); }
  post(path, opts) { return this.request('POST', path, opts); }
  put(path, opts) { return this.request('PUT', path, opts); }
  patch(path, opts) { return this.request('PATCH', path, opts); }
  delete(path, opts) { return this.request('DELETE', path, opts); }
}

export function makeClient(opts) {
  assertConfig({ needLocation: opts?.needLocation ?? true });
  return new GHLClient(opts);
}
