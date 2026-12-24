// Wrapper around Sub-Store Loon parser: after conversion, patch trojan+ws
// nodes missing ws Host / ALPN (host=<sni>, alpn=http/1.1).
const PARSER_URL = "https://github.com/sub-store-org/Sub-Store/releases/latest/download/sub-store-parser.loon.min.js";
const realDone = $done;
let finished = false;
function patch(content) {
  if (typeof content !== "string") return content;
  return content.split("\n").map((line) => {
    if (!/=\s*trojan,/i.test(line) || !/transport=ws/i.test(line)) return line;
    const sni = (line.match(/[, ]sni=([^,]+)/i) || [])[1];
    let out = line.trimEnd();
    if (sni && !/[, ]host=/i.test(out)) out += ",host=" + sni;
    if (!/[, ]alpn=/i.test(out)) out += ",alpn=http/1.1";
    return out;
  }).join("\n");
}
$httpClient.get({ url: PARSER_URL }, (err, resp, data) => {
  if (err || !data) { realDone({ error: "fetch sub-store parser failed: " + err }); return; }
  globalThis.$done = (result) => {
    if (finished) return; finished = true;
    if (result && typeof result.content === "string") result.content = patch(result.content);
    realDone(result);
  };
  try { eval(data); } catch (e) {
    if (!finished) { finished = true; realDone({ error: "parser eval failed: " + (e.stack||e) }); }
  }
});
