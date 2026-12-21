"use strict";
/* Exposes the core as one global object for the UI (browser) and tests (node vm). */
var LS;
(function (LS) {
    LS.VERSION = "0.1.0";
})(LS || (LS = {}));
globalThis.LSCore = LS;
