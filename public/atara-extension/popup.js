// ATARA — Save to inbox (Chrome extension)
//
// Connection: the user presses Connect, we generate a random challenge, open
// /connect-extension?challenge=... in a tab, and the already-signed-in page
// records their session against that challenge. We then claim it — one time —
// and keep the token in this extension's own storage. Nothing to paste, and no
// shared secret ships in this code.

const API = "https://atara.base44.app/api/apps/6a3ff10ead88517a2b22c5c8";
const CONNECT_PAGE = "https://atara.base44.app/connect-extension";
const PAIR_TIMEOUT_MS = 3 * 60 * 1000;
const POLL_MS = 2500;

let pollTimer = null;

const el = (id) => document.getElementById(id);

function show(view) {
  ["view-connect", "view-save", "view-busy"].forEach((name) => {
    el(name).classList.toggle("hidden", name !== view);
  });
}

function setStatus(id, text, kind) {
  const node = el(id);
  if (!node) return;
  node.textContent = text || "";
  node.className = "status" + (kind ? " " + kind : "");
}

async function readStore() {
  const store = await chrome.storage.local.get(["ataraToken", "ataraEmail", "ataraChallenge"]);
  return {
    token: store.ataraToken || "",
    email: store.ataraEmail || "",
    challenge: store.ataraChallenge || "",
  };
}

// Title, URL and highlighted text of the page the user is on.
async function pageContext() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) throw new Error("no tab");
    const [injected] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        title: document.title,
        url: location.href,
        selection: String(window.getSelection() || "").trim(),
      }),
    });
    return injected && injected.result ? injected.result : { title: "", url: "", selection: "" };
  } catch (error) {
    return { title: "", url: "", selection: "", error: "This page can't be captured." };
  }
}

async function fingerprint(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function claim(challenge) {
  const res = await fetch(API + "/functions/extension-pair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "claim", challenge }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data || !data.token) return null;
  await chrome.storage.local.set({ ataraToken: data.token, ataraEmail: data.email || "" });
  await chrome.storage.local.remove("ataraChallenge");
  return data;
}

function pollFor(challenge, startedAt) {
  clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    if (Date.now() - startedAt > PAIR_TIMEOUT_MS) {
      clearInterval(pollTimer);
      await chrome.storage.local.remove("ataraChallenge");
      setStatus("connect-status", "That took too long. Try connecting again.", "err");
      return;
    }
    const data = await claim(challenge);
    if (data) {
      clearInterval(pollTimer);
      showSave();
    }
  }, POLL_MS);
}

async function startPairing() {
  const challenge = crypto.randomUUID();
  await chrome.storage.local.set({ ataraChallenge: challenge });
  await chrome.tabs.create({ url: CONNECT_PAGE + "?challenge=" + encodeURIComponent(challenge) });
  setStatus("connect-status", "Finish signing in on the ATARA tab that just opened…");
  pollFor(challenge, Date.now());
}

async function showSave() {
  show("view-save");
  setStatus("save-status", "");

  const { email } = await readStore();
  el("email").textContent = email ? `(${email})` : "";
  el("note").value = "";

  const ctx = await pageContext();
  el("page-title").textContent = ctx.title || "Untitled page";
  el("page-url").textContent = ctx.url || "";

  const highlight = el("highlight");
  if (ctx.selection) {
    highlight.textContent = "“" + ctx.selection + "”";
    highlight.classList.remove("hidden");
  } else {
    highlight.textContent = "";
    highlight.classList.add("hidden");
  }

  if (ctx.error) {
    setStatus("save-status", ctx.error, "err");
    el("save").disabled = true;
  } else {
    el("save").disabled = false;
  }
}

async function save() {
  const { token } = await readStore();
  if (!token) {
    show("view-connect");
    setStatus("connect-status", "Connect ATARA first.", "err");
    return;
  }

  const ctx = await pageContext();
  const note = el("note").value.trim();
  const selection = ctx.selection || "";

  const lines = [];
  if (selection) lines.push(selection);
  if (note) lines.push("Note: " + note);
  lines.push("Source: " + (ctx.title || ctx.url) + " (" + ctx.url + ")");

  el("save").disabled = true;
  setStatus("save-status", "Saving to your inbox…");

  try {
    const res = await fetch(API + "/functions/captureThought", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({
        text: lines.join("\n\n"),
        capture_source: "chrome_extension",
        external_source_id: "chrome:" + (await fingerprint([ctx.url, selection, note].join("\n"))),
        device_platform: "chrome_extension",
        source_context: JSON.stringify({ url: ctx.url, title: ctx.title }),
      }),
    });

    if (res.status === 401) {
      await chrome.storage.local.remove(["ataraToken", "ataraEmail"]);
      show("view-connect");
      setStatus("connect-status", "Your ATARA session ended. Connect again.", "err");
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not save.");

    setStatus("save-status", data.deduped ? "Already in your inbox." : "Saved to your inbox.", "ok");
    el("note").value = "";
  } catch (error) {
    setStatus("save-status", error.message || "Could not save.", "err");
  } finally {
    el("save").disabled = false;
  }
}

async function disconnect() {
  clearInterval(pollTimer);
  await chrome.storage.local.remove(["ataraToken", "ataraEmail", "ataraChallenge"]);
  show("view-connect");
  setStatus("connect-status", "Disconnected.");
}

async function init() {
  const { token, challenge } = await readStore();

  if (token) {
    await showSave();
    return;
  }

  show("view-connect");

  // Resuming a pairing started before the popup was closed.
  if (challenge) {
    setStatus("connect-status", "Waiting for you to finish signing in…");
    const data = await claim(challenge);
    if (data) {
      await showSave();
      return;
    }
    pollFor(challenge, Date.now());
  }
}

el("connect").addEventListener("click", startPairing);
el("save").addEventListener("click", save);
el("disconnect").addEventListener("click", disconnect);
init();
