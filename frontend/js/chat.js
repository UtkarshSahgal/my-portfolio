// Chat box that talks to the FastAPI backend (../backend). The backend streams
// one JSON line first ({ section, draft, avatar }) telling the page what to do,
// then the answer text token by token as it is generated.
import { popIn, popOut } from "./motion.js";

// the deployed backend (Render); for local testing use "http://localhost:8000"
const API_URL = "https://portfolio-agent-56ph.onrender.com";

export function createChat({ el, opener, travel, getAvatar }) {
  const $ = (s) => el.querySelector(s);
  const log = $("#chatLog");
  const form = $("#chatForm");
  const input = $("#chatInput");
  let busy = false;

  const add = (who, text = "") => {
    const li = document.createElement("li");
    li.className = `chat__msg chat__msg--${who}`;
    li.textContent = text;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };

  function open() {
    opener.setAttribute("aria-expanded", "true");
    if (!log.children.length) add("bot", "hey! ask me about my work or my life, tell me where to take you, or ask me to dance or change my look.");
    popIn(el).then(() => input.focus());
  }
  function close() {
    opener.setAttribute("aria-expanded", "false");
    popOut(el);
  }

  // the backend picks a section (contact also gets the visitor's message
  // pre-filled) and/or an avatar edit: new look, or a move like a dance
  function act({ section, draft, avatar }) {
    if (avatar) getAvatar()?.apply(avatar);
    if (!section) return;
    if (section === "contact" && draft) document.querySelector("#mailForm textarea").value = draft;
    travel(section);
  }

  // tokens arrive faster than anyone can read: show them one word at a time
  function typer(el) {
    let queue = "", finished = false, timer;
    const done = new Promise((res) => {
      timer = setInterval(() => {
        const word = queue.match(/^\s*\S*/)[0];
        if (word) {
          el.textContent += word;
          queue = queue.slice(word.length);
          log.scrollTop = log.scrollHeight;
        } else if (finished) { clearInterval(timer); res(); }
      }, 35);
    });
    return {
      push: (text) => (queue += text),
      end: () => ((finished = true), done),
      stop: () => clearInterval(timer),
    };
  }

  async function ask(question) {
    busy = true;
    add("me", question);
    const reply = add("bot", "thinking...");
    const typing = typer(reply);
    getAvatar()?.ponder(true);
    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", acted = false, started = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        if (!acted) {
          const nl = buffer.indexOf("\n");
          if (nl < 0) continue; // the action line hasn't fully arrived yet
          act(JSON.parse(buffer.slice(0, nl)));
          buffer = buffer.slice(nl + 1);
          acted = true;
        }
        if (!buffer) continue;
        if (!started) { reply.textContent = ""; started = true; getAvatar()?.ponder(false); } // first token replaces "thinking..."
        typing.push(buffer);
        buffer = "";
      }
      await typing.end();
    } catch (err) {
      console.warn("Chat failed:", err);
      typing.stop();
      reply.textContent = "sorry, I can't reach my brain right now. try again in a bit.";
    }
    getAvatar()?.ponder(false);
    busy = false;
  }

  opener.addEventListener("click", open);
  $("#chatClose").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !el.hidden) close(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question || busy) return;
    input.value = "";
    ask(question);
  });
}
