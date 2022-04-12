var assert = require("assert");

// Extracted calendar helpers from js/main.js for testing

function pad(n) { return n < 10 ? "0" + n : "" + n; }

function localStamp(t) {
  return t.y + pad(t.mo) + pad(t.d) + "T" + pad(t.h) + pad(t.mi) + "00";
}

function utcStamp(t) {
  var iso =
    t.y + "-" + pad(t.mo) + "-" + pad(t.d) + "T" +
    pad(t.h) + ":" + pad(t.mi) + ":00+03:00";
  var date = new Date(iso);
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) + "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) + "Z"
  );
}

function escapeICS(str) {
  return str
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function detectPlatform(ua, platform, maxTouchPoints) {
  var isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (platform === "MacIntel" && maxTouchPoints > 1);
  var isMac = /Macintosh/.test(ua) && !isIOS;
  var isAndroid = /Android/.test(ua);
  return { ios: isIOS, mac: isMac, android: isAndroid, apple: isIOS || isMac };
}

// --- pad tests ---

assert.strictEqual(pad(0), "00");
assert.strictEqual(pad(1), "01");
assert.strictEqual(pad(9), "09");
assert.strictEqual(pad(10), "10");
assert.strictEqual(pad(31), "31");

// --- localStamp tests ---

var event = { y: 2026, mo: 9, d: 20, h: 19, mi: 0 };
assert.strictEqual(localStamp(event), "20260920T190000");

var midnight = { y: 2026, mo: 1, d: 1, h: 0, mi: 0 };
assert.strictEqual(localStamp(midnight), "20260101T000000");

var endOfDay = { y: 2026, mo: 12, d: 31, h: 23, mi: 59 };
assert.strictEqual(localStamp(endOfDay), "20261231T235900");

// --- utcStamp tests ---

// 19:00 UTC+3 = 16:00 UTC
var utc = utcStamp({ y: 2026, mo: 9, d: 20, h: 19, mi: 0 });
assert.strictEqual(utc, "20260920T160000Z");

// 00:00 UTC+3 = 21:00 previous day UTC
var utcMidnight = utcStamp({ y: 2026, mo: 9, d: 20, h: 0, mi: 0 });
assert.strictEqual(utcMidnight, "20260919T210000Z");

// --- escapeICS tests ---

assert.strictEqual(escapeICS("hello"), "hello");
assert.strictEqual(escapeICS("a;b,c\\d"), "a\\;b\\,c\\\\d");
assert.strictEqual(escapeICS("line1\nline2"), "line1\\nline2");

// --- detectPlatform tests ---

var iphone = detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS)", "", 0);
assert.strictEqual(iphone.ios, true);
assert.strictEqual(iphone.apple, true);
assert.strictEqual(iphone.android, false);

var android = detectPlatform("Mozilla/5.0 (Linux; Android 14)", "", 0);
assert.strictEqual(android.android, true);
assert.strictEqual(android.ios, false);

var mac = detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X)", "", 0);
assert.strictEqual(mac.mac, true);
assert.strictEqual(mac.apple, true);
assert.strictEqual(mac.ios, false);

var ipados = detectPlatform("Mozilla/5.0", "MacIntel", 5);
assert.strictEqual(ipados.ios, true);
assert.strictEqual(ipados.apple, true);

var windows = detectPlatform("Mozilla/5.0 (Windows NT 10.0)", "Win32", 0);
assert.strictEqual(windows.ios, false);
assert.strictEqual(windows.mac, false);
assert.strictEqual(windows.android, false);
assert.strictEqual(windows.apple, false);

console.log("All calendar/invitation tests passed.");
