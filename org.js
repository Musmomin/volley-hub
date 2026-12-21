// Volley Hub — turnir tashkilotchisi.
// Bosqichlar: 1) sozlash  2) jamoalar  3) taqvim va natijalar  4) jadval va g'olib.
// Ma'lumotlar faqat shu brauzerda (localStorage) saqlanadi.
{
  const KEY = "vh-org";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

  // Katta g'alaba hisoblari: 3 setlik o'yinda "3:0 / 3:1", 2 setlikda "2:0"
  const big = (w, or) => [...Array(w - 1)].map((_, i) => `${w}:${i}`).join(or);
  const T = {
    ru: {
      title: "Организатор турнира",
      lead: "Создайте турнир, добавьте команды — расписание и таблица посчитаются сами, победитель определится автоматически.",
      steps: ["Настройка", "Команды", "Матчи", "Победитель"],
      name: "Название турнира",
      namePh: "Например, Зимний кубок",
      format: "Формат",
      rr: "Круговой: каждый с каждым",
      po: "Плей-офф: на выбывание",
      bo: "Матч до",
      bo3: "2 побед в сетах (из 3)",
      bo5: "3 побед в сетах (из 5)",
      team: "Команда",
      teamPh: "Название команды",
      add: "Добавить",
      demo: "Добавить команды лиги",
      remove: "Удалить",
      need: (f) => (f === "po" ? "Для плей-офф нужно 4 или 8 команд." : "Нужно минимум 3 команды."),
      dup: "Такая команда уже есть.",
      start: "Составить расписание",
      reset: "Новый турнир",
      sure: "Точно удалить турнир?",
      round: "Тур",
      prnd: (n, all) =>
        n === all - 1 ? "Финал" : n === all - 2 && all > 1 ? "Полуфинал" : "1/4 финала",
      save: "Сохранить",
      enter: "Ввести счёт",
      edit: "Изменить",
      bad: (w) => `Счёт по сетам: у победителя ${w}, у проигравшего меньше ${w}.`,
      table: "Турнирная таблица",
      th: ["#", "Команда", "И", "В", "П", "Сеты", "Очки"],
      rule: (w) =>
        `Очки: победа ${big(w, " или ")} — 3, победа ${w}:${w - 1} — 2, поражение ${w - 1}:${w} — 1. При равенстве очков — победы, затем соотношение сетов.`,
      bracket: "Сетка плей-офф",
      wait: "Ожидает соперника",
      champ: "Победитель турнира",
      second: "2 место",
      third: "3 место",
      left: (n) => `Осталось сыграть: ${n}`,
      saved:
        "Сохраняется только в этом браузере. Общий доступ для всех заработает после подключения сервера.",
      empty: "Добавьте команды — здесь появится расписание.",
      teams: "команд",
    },
    uz: {
      title: "Turnir tashkilotchisi",
      lead: "Turnir yarating, jamoalarni qo'shing — taqvim va jadval o'zi hisoblanadi, g'olib avtomatik aniqlanadi.",
      steps: ["Sozlash", "Jamoalar", "O'yinlar", "G'olib"],
      name: "Turnir nomi",
      namePh: "Masalan, Qishki kubok",
      format: "Format",
      rr: "Aylanma: har kim har kim bilan",
      po: "Pley-off: yutqazgan chiqadi",
      bo: "O'yin",
      bo3: "2 set g'alabagacha (3 tadan)",
      bo5: "3 set g'alabagacha (5 tadan)",
      team: "Jamoa",
      teamPh: "Jamoa nomi",
      add: "Qo'shish",
      demo: "Liga jamoalarini qo'shish",
      remove: "O'chirish",
      need: (f) =>
        f === "po" ? "Pley-off uchun 4 yoki 8 ta jamoa kerak." : "Kamida 3 ta jamoa kerak.",
      dup: "Bunday jamoa allaqachon bor.",
      start: "Taqvim tuzish",
      reset: "Yangi turnir",
      sure: "Turnir o'chirilsinmi?",
      round: "Tur",
      prnd: (n, all) =>
        n === all - 1 ? "Final" : n === all - 2 && all > 1 ? "Yarim final" : "Chorak final",
      save: "Saqlash",
      enter: "Hisobni kiritish",
      edit: "O'zgartirish",
      bad: (w) => `Setlar hisobi: g'olibda ${w}, yutqazganda ${w} dan kam.`,
      table: "Turnir jadvali",
      th: ["#", "Jamoa", "O'", "G'", "M", "Setlar", "Ochko"],
      rule: (w) =>
        `Ochko: ${big(w, " yoki ")} g'alaba — 3, ${w}:${w - 1} g'alaba — 2, ${w - 1}:${w} mag'lubiyat — 1. Ochko teng bo'lsa — g'alabalar, keyin setlar nisbati.`,
      bracket: "Pley-off to'ri",
      wait: "Raqib kutilmoqda",
      champ: "Turnir g'olibi",
      second: "2-o'rin",
      third: "3-o'rin",
      left: (n) => `O'ynalishi kerak: ${n}`,
      saved:
        "Faqat shu brauzerda saqlanadi. Hamma uchun umumiy ko'rinish server ulanganda ishlaydi.",
      empty: "Jamoalarni qo'shing — bu yerda taqvim paydo bo'ladi.",
      teams: "jamoa",
    },
  };
  const LEAGUE = [
    "Toshkent Lochinlari",
    "Navoiy Metall",
    "Samarqand Yulduzi",
    "Farg'ona Bars",
    "Andijon Shamol",
    "Buxoro To'lqin",
    "Qum Qushlari",
    "Quyosh Juftligi",
  ];

  // ---------- Holat ----------
  const fresh = () => ({ name: "", format: "rr", win: 3, teams: [], rounds: null });
  let st = fresh();
  try {
    st = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch (e) {}
  };
  let msg = "",
    editing = null, // "r-m" — tahrirlanayotgan o'yin
    sure = false;
  const L = () => (document.documentElement.lang === "uz" ? "uz" : "ru");

  // ---------- Taqvim tuzish ----------
  // Aylanma tizim: "doira usuli" — birinchi jamoa joyida, qolganlari har turda bir qadam suriladi.
  function roundRobin(teams) {
    const list = [...teams];
    if (list.length % 2) list.push(null); // toq bo'lsa — dam oluvchi
    const n = list.length,
      rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const ms = [];
      for (let i = 0; i < n / 2; i++) {
        const a = list[i],
          b = list[n - 1 - i];
        if (a !== null && b !== null) ms.push({ a, b, r: null });
      }
      rounds.push(ms);
      list.splice(1, 0, list.pop());
    }
    return rounds;
  }
  // Pley-off: 1-o'rin 8-o'rin bilan, 4 — 5, 2 — 7, 3 — 6 (yoki 4 jamoada 1–4, 2–3).
  function playoff(teams) {
    const seed =
      teams.length === 8
        ? [
            [0, 7],
            [3, 4],
            [1, 6],
            [2, 5],
          ]
        : [
            [0, 3],
            [1, 2],
          ];
    const rounds = [seed.map(([i, j]) => ({ a: i, b: j, r: null }))];
    for (let k = rounds[0].length / 2; k >= 1; k /= 2)
      rounds.push([...Array(k)].map(() => ({ a: null, b: null, r: null })));
    return rounds;
  }
  // Pley-offda g'oliblarni keyingi bosqichga o'tkazish
  function advance() {
    if (st.format !== "po") return;
    for (let r = 1; r < st.rounds.length; r++)
      st.rounds[r].forEach((m, i) => {
        const a = winner(st.rounds[r - 1][i * 2]),
          b = winner(st.rounds[r - 1][i * 2 + 1]);
        if (m.a !== a || m.b !== b) {
          m.a = a;
          m.b = b;
          m.r = null; // oldingi bosqich o'zgarsa, natija qayta kiritiladi
        }
      });
  }
  const winner = (m) => (m && m.r ? (m.r[0] > m.r[1] ? m.a : m.b) : null);
  const loser = (m) => (m && m.r ? (m.r[0] > m.r[1] ? m.b : m.a) : null);

  // ---------- Jadval hisoblash ----------
  function standings() {
    const w = st.win;
    const rows = st.teams.map((n, i) => ({ i, n, p: 0, W: 0, Lo: 0, sw: 0, sl: 0, pts: 0 }));
    st.rounds.flat().forEach((m) => {
      if (!m.r || m.a === null || m.b === null) return;
      const [x, y] = m.r,
        A = rows[m.a],
        B = rows[m.b],
        aw = x > y;
      A.p++;
      B.p++;
      A.sw += x;
      A.sl += y;
      B.sw += y;
      B.sl += x;
      const [Wt, Lt] = aw ? [A, B] : [B, A],
        lostSets = Math.min(x, y);
      Wt.W++;
      Lt.Lo++;
      if (lostSets === w - 1) {
        Wt.pts += 2;
        Lt.pts += 1;
      } // 3:2 yoki 2:1
      else Wt.pts += 3;
    });
    const ratio = (r) => (r.sl ? r.sw / r.sl : r.sw ? 99 : 0);
    return rows.sort(
      (a, b) => b.pts - a.pts || b.W - a.W || ratio(b) - ratio(a) || a.n.localeCompare(b.n),
    );
  }

  // ---------- Chizish ----------
  function render() {
    const t = T[L()],
      started = !!st.rounds,
      all = started ? st.rounds.flat().filter((m) => m.a !== null && m.b !== null) : [],
      left = started ? st.rounds.flat().filter((m) => !m.r).length : 0,
      done = started && left === 0;
    const step = !st.teams.length ? 0 : !started ? 1 : done ? 3 : 2;

    document.querySelectorAll("[data-ot]").forEach((e) => (e.textContent = t[e.dataset.ot]));
    $("oSteps").innerHTML = t.steps
      .map((s, i) => `<li class="${i < step ? "ok" : i === step ? "now" : ""}">${s}</li>`)
      .join("");

    // Sozlash paneli
    $("oName").placeholder = t.namePh;
    $("oTeam").placeholder = t.teamPh;
    if (document.activeElement !== $("oName")) $("oName").value = st.name;
    $("oFormat").innerHTML = ["rr", "po"]
      .map((k) => `<option value="${k}" ${st.format === k ? "selected" : ""}>${t[k]}</option>`)
      .join("");
    $("oWin").innerHTML = [2, 3]
      .map(
        (k) =>
          `<option value="${k}" ${st.win === k ? "selected" : ""}>${t.bo + " " + t["bo" + (k * 2 - 1)]}</option>`,
      )
      .join("");
    ["oName", "oFormat", "oWin", "oTeam", "oAdd", "oDemo", "oStart"].forEach(
      (id) => ($(id).disabled = started),
    );
    $("oTeams").innerHTML = st.teams
      .map(
        (n, i) =>
          `<li><span>${i + 1}. ${esc(n)}</span>${started ? "" : `<button data-del="${i}" aria-label="${t.remove}">×</button>`}</li>`,
      )
      .join("");
    $("oCount").textContent = st.teams.length + " " + t.teams;
    $("oMsg").textContent = msg;
    $("oReset").textContent = sure ? t.sure : t.reset;
    $("oReset").classList.toggle("warn", sure);
    $("oSave").textContent = t.saved;

    // O'ng tomon: taqvim, natijalar, jadval, g'olib
    if (!started) {
      $("oView").innerHTML = `<div class="o-empty">${t.empty}</div>`;
      return;
    }
    const nm = (i) => (i === null ? `<i>${t.wait}</i>` : esc(st.teams[i]));
    // Bitta o'yin kartasi: har jamoa alohida qatorda, o'ng tomonda setlar hisobi
    const match = (m, r, k) => {
      const id = r + "-" + k,
        ready = m.a !== null && m.b !== null;
      if (editing === id)
        return `<form class="o-m edit" data-f="${id}">
          <label class="o-t"><span>${nm(m.a)}</span><input id="oa-${id}" type="number" min="0" max="${st.win}" inputmode="numeric" value="${m.r ? m.r[0] : ""}"></label>
          <label class="o-t"><span>${nm(m.b)}</span><input id="ob-${id}" type="number" min="0" max="${st.win}" inputmode="numeric" value="${m.r ? m.r[1] : ""}"></label>
          <span class="o-err" role="alert"></span><button class="btn b">${t.save}</button></form>`;
      const aw = m.r && m.r[0] > m.r[1],
        cls = (win) => (m.r ? (win ? "win" : "lose") : "");
      return `<div class="o-m ${m.r ? "played" : ""}">
        <div class="o-t ${cls(aw)}"><span>${nm(m.a)}</span><b>${m.r ? m.r[0] : "–"}</b></div>
        <div class="o-t ${cls(!aw)}"><span>${nm(m.b)}</span><b>${m.r ? m.r[1] : "–"}</b></div>
        ${ready ? `<button class="chip" data-e="${id}">${m.r ? t.edit : t.enter}</button>` : ""}</div>`;
    };
    const roundsHTML = st.rounds
      .map(
        (ms, r) =>
          `<div class="o-r"><h4>${st.format === "po" ? t.prnd(r, st.rounds.length) : t.round + " " + (r + 1)}</h4>${ms.map((m, k) => match(m, r, k)).join("")}</div>`,
      )
      .join("");

    let result = "";
    if (st.format === "rr") {
      const rows = standings();
      result = `<h3 class="sub">${t.table}</h3><div class="scroll"><table><thead><tr>${t.th.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
        .map(
          (x, i) =>
            `<tr class="${i === 0 && done ? "top" : ""}"><td>${i + 1}</td><td>${esc(x.n)}</td><td>${x.p}</td><td>${x.W}</td><td>${x.Lo}</td><td>${x.sw}:${x.sl}</td><td><b>${x.pts}</b></td></tr>`,
        )
        .join("")}</tbody></table></div><p class="small">${t.rule(st.win)}</p>`;
      if (done)
        result =
          podium(
            t,
            rows.slice(0, 3).map((x) => x.n),
          ) + result;
    } else {
      const fin = st.rounds[st.rounds.length - 1][0];
      if (done) {
        const semis = st.rounds[st.rounds.length - 2] || [];
        const thirds = semis
          .map(loser)
          .filter((x) => x !== null)
          .map((i) => st.teams[i]);
        result = podium(t, [st.teams[winner(fin)], st.teams[loser(fin)]], thirds);
      }
    }
    $("oView").innerHTML =
      `${result}<div class="o-head"><h3 class="sub">${st.format === "po" ? t.bracket : st.name || t.title}</h3><span class="small">${done ? "" : t.left(left)}</span></div><div class="o-rounds ${st.format}">${roundsHTML}</div>`;
    const f = document.querySelector("#oView form input");
    if (f) f.focus();
  }
  function podium(t, top, thirds) {
    const third = thirds ? thirds.join(", ") : top[2];
    return `<div class="champ"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v14c0 9-6 16-14 16S18 31 18 22z" fill="#ffd34d"/><path d="M18 12H8c0 9 4 14 11 15M46 12h10c0 9-4 14-11 15" fill="none" stroke="#ffd34d" stroke-width="4"/><rect x="28" y="38" width="8" height="10" fill="#e0a92e"/><rect x="20" y="48" width="24" height="8" rx="2" fill="#ffd34d"/></svg>
      <div><span class="small">${esc(st.name || t.title)} · ${t.champ}</span><b>${esc(top[0])}</b>
      <span class="small">${t.second}: ${esc(top[1])}${third ? ` · ${t.third}: ${esc(third)}` : ""}</span></div></div>`;
  }

  // ---------- Hodisalar ----------
  function addTeam(name) {
    const t = T[L()];
    name = name.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (st.teams.some((x) => x.toLowerCase() === name.toLowerCase())) {
      msg = t.dup;
      return;
    }
    if (st.teams.length >= 16) return;
    st.teams.push(name);
    msg = "";
  }
  $("oName").addEventListener("input", (e) => {
    st.name = e.target.value;
    save();
  });
  $("oFormat").addEventListener("change", (e) => {
    st.format = e.target.value;
    msg = "";
    save();
    render();
  });
  $("oWin").addEventListener("change", (e) => {
    st.win = +e.target.value;
    save();
    render();
  });
  $("oForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addTeam($("oTeam").value);
    $("oTeam").value = "";
    save();
    render();
    $("oTeam").focus();
  });
  $("oDemo").addEventListener("click", () => {
    const names = window.vhTeamName || ((x) => x);
    (st.format === "po" ? LEAGUE.slice(0, 4) : LEAGUE.slice(0, 6)).forEach((n) =>
      addTeam(names(n)),
    );
    save();
    render();
  });
  $("oTeams").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    st.teams.splice(+b.dataset.del, 1);
    save();
    render();
  });
  $("oStart").addEventListener("click", () => {
    const t = T[L()],
      n = st.teams.length;
    if (st.format === "po" ? n !== 4 && n !== 8 : n < 3) {
      msg = t.need(st.format);
      return render();
    }
    msg = "";
    st.rounds = st.format === "po" ? playoff(st.teams) : roundRobin(st.teams.map((_, i) => i));
    save();
    render();
    $("oView").scrollIntoView({ block: "nearest" });
  });
  $("oReset").addEventListener("click", () => {
    if (!sure) {
      sure = true;
      render();
      // 3 soniyadan keyin faqat tugma yozuvi qaytadi (kiritilayotgan hisob o'chmasin)
      setTimeout(() => {
        sure = false;
        $("oReset").textContent = T[L()].reset;
        $("oReset").classList.remove("warn");
      }, 3000);
      return;
    }
    sure = false;
    st = fresh();
    editing = null;
    msg = "";
    save();
    render();
  });
  $("oView").addEventListener("click", (e) => {
    const b = e.target.closest("[data-e]");
    if (b) {
      editing = b.dataset.e;
      render();
    }
  });
  $("oView").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = e.target.dataset.f,
      [r, k] = id.split("-").map(Number),
      x = +$("oa-" + id).value,
      y = +$("ob-" + id).value,
      w = st.win,
      t = T[L()];
    // To'g'ri hisob: g'olibda aynan w set, yutqazganda w dan kam
    if (
      !(
        Math.max(x, y) === w &&
        Math.min(x, y) < w &&
        Number.isInteger(x) &&
        Number.isInteger(y) &&
        x >= 0 &&
        y >= 0
      )
    ) {
      e.target.querySelector(".o-err").textContent = t.bad(w);
      return;
    }
    st.rounds[r][k].r = [x, y];
    editing = null;
    advance();
    save();
    render();
  });
  document.addEventListener("vh:render", render);
  render();
}
