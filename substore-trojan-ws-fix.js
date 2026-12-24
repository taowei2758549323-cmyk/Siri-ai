// Sub-Store script operator: fix trojan+ws nodes missing ws Host / ALPN.
function operator(proxies) {
  return proxies.map((p) => {
    if (p.type === "trojan" && p.network === "ws") {
      p["ws-opts"] = p["ws-opts"] || {};
      p["ws-opts"].headers = p["ws-opts"].headers || {};
      if (p.sni && !p["ws-opts"].headers.Host) p["ws-opts"].headers.Host = p.sni;
      p.alpn = ["http/1.1"];
    }
    return p;
  });
}
