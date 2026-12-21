(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const store = {
    read(key) { try { const value = JSON.parse(localStorage.getItem("bodhi:" + key) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } },
    write(key, value) { try { localStorage.setItem("bodhi:" + key, JSON.stringify(value)); return true; } catch { toast("Storage is unavailable in this browser."); return false; } },
    clear(key) { try { localStorage.removeItem("bodhi:" + key); } catch {} }
  };
  let toastTimer;
  function toast(message) { const node = $("#toast"); node.textContent = message; node.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 2400); }
  function safeText(value, max) { return String(value || "").trim().slice(0, max); }
  function askClear(label) { return window.confirm("Clear all " + label + " saved in this browser?"); }

  // Theme preference
  const savedTheme = localStorage.getItem("bodhi:theme");
  if (savedTheme === "light") document.documentElement.classList.add("light");
  $("#themeToggle").addEventListener("click", () => {
    document.documentElement.classList.toggle("light");
    localStorage.setItem("bodhi:theme", document.documentElement.classList.contains("light") ? "light" : "dark");
  });

  // Candles
  function renderCandles() {
    const area = $("#candleArea"); area.replaceChildren();
    const candles = store.read("candles");
    if (!candles.length) { const empty = document.createElement("span"); empty.className = "empty-state"; empty.textContent = "Your candle can be the first light."; area.append(empty); return; }
    candles.slice(-36).reverse().forEach(item => {
      const chip = document.createElement("div"); chip.className = "candle-item";
      const flame = document.createElement("span"); flame.className = "candle-flame"; flame.textContent = "🕯️";
      const name = document.createElement("span"); name.textContent = item.name || "With love";
      chip.append(flame, name); area.append(chip);
    });
  }
  $("#candleForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = safeText($("#candleName").value, 32);
    const candles = store.read("candles"); candles.push({name, at: Date.now()});
    if (store.write("candles", candles)) { $("#candleName").value = ""; renderCandles(); toast("A little light for Bodhi 🕯️"); }
  });
  $("#clearCandles").addEventListener("click", () => { if (askClear("candles")) { store.clear("candles"); renderCandles(); } });
  renderCandles();

  // Gifts
  function renderGifts() {
    const area = $("#giftArea"); area.replaceChildren();
    const gifts = store.read("gifts");
    if (!gifts.length) { const empty = document.createElement("span"); empty.className = "empty-state"; empty.textContent = "The garden is waiting for a little kindness."; area.append(empty); return; }
    gifts.slice(-30).forEach(item => { const gift = document.createElement("span"); gift.className = "gift-item"; gift.textContent = item.icon; gift.setAttribute("aria-label", item.label); area.append(gift); });
  }
  document.querySelectorAll("[data-gift]").forEach(button => button.addEventListener("click", () => {
    const icon = button.dataset.gift; const labels = {"🌹":"Rose","🦴":"Bone","❤️":"Heart","🌼":"Flower"};
    const gifts = store.read("gifts"); gifts.push({icon, label:labels[icon] || "Gift", at:Date.now()});
    if (store.write("gifts", gifts)) { renderGifts(); toast(labels[icon] + " left for Bodhi."); }
  }));
  $("#clearGifts").addEventListener("click", () => { if (askClear("gifts")) { store.clear("gifts"); renderGifts(); } });
  renderGifts();

  // Guestbook — local to this browser, with safe DOM text rendering
  function renderMessages() {
    const list = $("#messages"); list.replaceChildren();
    const messages = store.read("messages");
    if (!messages.length) { const empty = document.createElement("li"); empty.className = "empty-state"; empty.textContent = "No messages yet. Leave the first one for Bodhi."; list.append(empty); return; }
    messages.slice(-12).reverse().forEach(item => {
      const li = document.createElement("li"); li.className = "message-item";
      const author = document.createElement("strong"); author.textContent = item.name || "A friend";
      const message = document.createElement("p"); message.textContent = item.message;
      li.append(author, message); list.append(li);
    });
  }
  $("#messageInput").addEventListener("input", () => { $("#charCount").textContent = $("#messageInput").value.length + " / 500"; });
  $("#messageForm").addEventListener("submit", event => {
    event.preventDefault();
    const message = safeText($("#messageInput").value, 500);
    if (!message) return;
    const messages = store.read("messages"); messages.push({name:safeText($("#messageName").value, 40), message, at:Date.now()});
    if (store.write("messages", messages)) { $("#messageInput").value = ""; $("#messageName").value = ""; $("#charCount").textContent = "0 / 500"; renderMessages(); toast("Your message has been saved."); }
  });
  $("#clearMessages").addEventListener("click", () => { if (askClear("guestbook messages")) { store.clear("messages"); renderMessages(); } });
  renderMessages();

  // Music is only loaded after an explicit click; browsers commonly block autoplay.
  let musicOn = false;
  $("#musicToggle").addEventListener("click", () => {
    const player = $("#musicPlayer");
    if (!musicOn) {
      const frame = document.createElement("iframe");
      frame.title = "Memorial music"; frame.width = "1"; frame.height = "1";
      frame.allow = "autoplay; encrypted-media"; frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.src = "https://www.youtube-nocookie.com/embed/gPYODbvQgD4?autoplay=1&loop=1&playlist=gPYODbvQgD4";
      player.replaceChildren(frame); musicOn = true;
      $("#musicToggle").textContent = "♫ Stop memorial music";
      toast("Memorial music is playing.");
    } else {
      player.replaceChildren(); musicOn = false;
      $("#musicToggle").textContent = "♫ Play memorial music";
      toast("Music stopped.");
    }
  });
})();