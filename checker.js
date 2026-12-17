// Rule-based link checker. Runs in the browser; the address is never opened or sent anywhere.
const input = document.getElementById("link");

function check() {
  const out = document.getElementById("marked");
  const list = document.getElementById("reasons");
  out.replaceChildren();
  list.replaceChildren();
  const text = input.value.trim();
  if (!text) return;

  let url;
  try {
    url = new URL(text.includes("://") ? text : "https://" + text);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")) throw 0;
  } catch {
    list.append(item("That does not look like a web address."));
    return;
  }

  const reasons = new Set();
  const add = (value, reason) => {
    const span = document.createElement("span");
    span.textContent = value;
    if (reason) {
      span.className = "bad-part";
      reasons.add(reason);
    }
    out.append(span);
  };

  add(url.protocol + "//", url.protocol === "http:" && "http: the connection is not encrypted.");
  if (url.username || url.password) {
    add(url.username + (url.password ? ":" + url.password : "") + "@",
        "Text before @ is not the website. It can hide the real address.");
  }

  const host = url.hostname;
  if (/^\d+(\.\d+){3}$/.test(host)) {
    add(host, "A number (IP address) is used instead of a domain name.");
  } else {
    const parts = host.split(".");
    // Endings such as co.in or ac.in take one more label
    const size = parts.length > 2 && /^(co|ac|gov|org|net)\.[a-z]{2}$/.test(parts.slice(-2).join(".")) ? 3 : 2;
    const sub = parts.slice(0, -size).join(".");
    const domain = parts.slice(-size).join(".");
    if (sub) {
      add(sub, sub !== "www" && /bank|login|secure|verify|paypal|google|amazon|\.(com|in)\b|example/.test(sub) &&
          "The part before the real domain is made to look trustworthy.");
      add(".");
    }
    let why = false;
    if (host.includes("xn--")) why = "Uses special characters that can imitate other letters.";
    else if (/[a-z][01][a-z]/.test(domain)) why = "A digit may be replacing a letter (0 for o, 1 for l).";
    else if (/^rn|rny/.test(domain)) why = "'rn' can look like the letter 'm'.";
    else if (domain.includes("-")) why = "Hyphenated domain: check that it is the official one.";
    else if (/login|verify|secure|kyc|free|gift|prize/.test(domain)) why = "The domain contains a bait word.";
    add(domain, why);
  }
  if (url.port) add(":" + url.port, "Unusual port number.");
  add(url.pathname + url.search + url.hash);

  const found = reasons.size ? [...reasons] :
      ["No obvious warning signs. This does not prove the site is safe."];
  list.append(...found.map(item));
}

function item(message) {
  const li = document.createElement("li");
  li.textContent = message;
  return li;
}

input.addEventListener("input", check);
