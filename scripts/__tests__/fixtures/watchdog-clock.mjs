// Deterministic clock for the broker integration fixture; never imported by production.
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : ['2026-12-26T05:00:00Z'])); }
  static now() { return new RealDate('2026-12-26T05:00:00Z').getTime(); }
};
