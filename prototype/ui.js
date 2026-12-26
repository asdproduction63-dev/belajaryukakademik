const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

// Ikon Lucide, sama dengan yang dipakai aplikasi; hanya penunjuk fungsi.
const ICON = {
  back: "m12 19-7-7 7-7M19 12H5", check: "M20 6 9 17l-5-5", x: "M18 6 6 18M6 6l12 12", right: "m9 18 6-6-6-6",
  plus: "M5 12h14M12 5v14", up: "m5 12 7-7 7 7M12 19V5", down: "M12 5v14M19 12l-7 7-7-7",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", edit: "M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z",
  trash: "M3 6h18M19 6v14H5V6M8 6V3h8v3", print: "M6 9V3h12v6M6 18H3v-9h18v9h-3M6 14h12v7H6z",
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19",
  share: "M12 15V3M8 7l4-4 4 4M5 12v9h14v-9", book: "M12 7v14M3 18V4h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v14h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  quiz: "M9 4H5v17h14V4h-4M9 2h6v4H9zM8 13l2 2 5-5", retry: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
let sw = 0;
const swoosh = (t) => `<span class="swoosh">${t}<svg aria-hidden="true" viewBox="0 0 300 16" preserveAspectRatio="none"><defs><linearGradient id="s${++sw}"><stop stop-color="#4338ca"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><path d="M5 12.5C70 5 170 2.5 295 5" fill="none" stroke="url(#s${sw})" stroke-width="5.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></span>`;
const meter = (label, a, b) => `<div class="stack" style="gap:5px"><div class="row between small"><span>${label}</span><span class="b num">${a} dari ${b}</span></div><div class="meter ${a >= b ? "full" : ""}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${(a / b) * 100}%"></i></div></div>`;
const existing = (name) => `halaman-lama.html?nama=${encodeURIComponent(name)}`;

function toast(text) {
  $(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
}

(function shell() {
  const role = document.body.dataset.role;
  const here = document.body.dataset.nav;
  const cur = (k) => (here === k ? ' aria-current="page"' : "");
  const nav = role === "tamu"
    ? `<a class="nav" href="${existing("Masuk")}">Masuk</a><a class="btn" href="${existing("Daftar")}">Daftar</a>`
    : `<a class="nav" href="kelas-saya.html"${cur("kelas-saya")}>${icon("book")}Kelas Saya</a>` +
      (role === "admin" ? `<a class="nav" href="admin-kelas.html"${cur("admin")}>Admin</a>` : "") +
      `<span class="avatar" role="img" aria-label="Akun: ${role === "admin" ? "Admin Contoh" : DATA.student}">${role === "admin" ? "AC" : "SC"}</span>`;
  document.body.insertAdjacentHTML("afterbegin", `
    <div class="proto"><div><span>Prototipe, semua isi adalah data contoh</span><a href="index.html">Semua halaman</a></div></div>
    <header class="top"><div><a href="katalog.html" aria-label="BelajarYuk Akademik, ke katalog"><img src="../public/brand/logo-terang.png" alt="" width="147" height="40"></a><nav aria-label="Akun">${nav}</nav></div></header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="foot"><div><img src="../public/brand/logo-gelap.png" alt="BelajarYuk Akademik" width="161" height="44"><a href="katalog.html">Katalog kelas</a><a href="kelas-saya.html">Kelas Saya</a></div></footer>`);
  document.querySelectorAll("[data-swoosh]").forEach((el) => { el.outerHTML = swoosh(el.innerHTML); });
  document.querySelectorAll("[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
  const side = $("#menu-admin");
  if (side) side.innerHTML = ["Ringkasan", "Kelas & materi", "Pengguna", "Pengajar", "Transaksi"].map((n) =>
    n === "Kelas & materi" ? `<a class="nav" aria-current="page" href="admin-kelas.html">Kelas &amp; materi</a>` : `<a class="nav" href="${existing(n)}">${n}</a>`).join("");
})();

/**
 * Kuis yang bisa dikerjakan, dinilai, dan diulang. Dipakai kuis siswa dan kuis contoh.
 * onResult(score) dipanggil sekali per pengiriman; after(score, ok) mengisi langkah berikutnya.
 */
function mountQuiz(root, { quiz, questions, onResult = () => {}, after, failFirst = false }) {
  let failing = failFirst;
  const L = "ABCD";

  function form() {
    root.innerHTML = `<form novalidate>
      <nav class="jump" aria-label="Lompat ke soal">${questions.map((_, i) => `<a href="#soal-${i + 1}" aria-label="Soal ${i + 1}, belum dijawab">${i + 1}</a>`).join("")}</nav>
      <div style="margin-top:20px">${questions.map((q, i) => `
        <fieldset class="q" id="soal-${i + 1}" aria-describedby="galat-${i}"><legend><span class="no">${i + 1}.</span><span>${esc(q.prompt)}</span></legend>
        <p class="err" id="galat-${i}" hidden>Soal ini belum dijawab.</p>
        <div class="opts">${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span class="l">${L[j]}</span><span class="t">${esc(o)}</span></label>`).join("")}</div></fieldset>`).join("")}</div>
      <div class="bar"><p class="note err" role="alert" hidden style="margin-bottom:10px"></p><div class="row between"><span class="small b num" data-count aria-live="polite">0 dari ${questions.length} dijawab</span><button class="btn">Kirim Jawaban</button></div></div></form>`;
    const f = $("form", root), alertBox = $("[role=alert]", f), send = $(".btn", f);
    const links = [...f.querySelectorAll(".jump a")];
    const answers = () => questions.map((_, i) => { const v = new FormData(f).get("q" + i); return v === null ? null : Number(v); });
    f.addEventListener("change", (e) => {
      const i = Number(e.target.name.slice(1));
      links[i].className = "on"; links[i].setAttribute("aria-label", `Soal ${i + 1}, sudah dijawab`);
      $("#galat-" + i, f).hidden = true;
      const n = answers().filter((a) => a !== null).length;
      $("[data-count]", f).textContent = `${n} dari ${questions.length} dijawab`;
      if (n === questions.length) alertBox.hidden = true;
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const a = answers(), miss = a.flatMap((v, i) => (v === null ? [i] : []));
      if (miss.length) {
        miss.forEach((i) => { links[i].className = "miss"; $("#galat-" + i, f).hidden = false; });
        alertBox.textContent = `Masih ada ${miss.length} soal kosong. Jawab dulu nomor ${miss.map((i) => i + 1).join(", ")}.`;
        alertBox.hidden = false;
        $(`[name=q${miss[0]}]`, f).focus();
        return;
      }
      alertBox.hidden = true; send.disabled = true; send.textContent = "Menilai…";
      setTimeout(() => {
        if (failing) {
          failing = false;
          alertBox.textContent = "Jawaban belum terkirim karena koneksi terputus. Pilihanmu masih tersimpan di halaman ini, coba kirim lagi.";
          alertBox.hidden = false; send.disabled = false; send.textContent = "Kirim lagi";
          return;
        }
        const right = a.filter((v, i) => v === questions[i].answer).length;
        const score = Math.round((right / questions.length) * 100);
        onResult(score);
        result(a, right, score);
      }, 600);
    });
  }

  function result(a, right, score) {
    const ok = score >= quiz.pass;
    root.innerHTML = `
      <section class="result" aria-labelledby="hasil"><div class="score ${ok ? "" : "no"}"><span class="sr">Nilai </span>${score}<svg viewBox="0 0 172 136" aria-hidden="true"><path pathLength="1" d="M120 14C70 2 12 22 9 68c-3 42 44 60 86 57 44-3 72-28 68-64C159 28 118 8 66 20"/></svg></div>
      <div class="stack"><h2 id="hasil" tabindex="-1" style="font-size:1.7rem">${ok ? "Lulus! Kerjamu rapi." : "Belum lulus, coba sekali lagi."}</h2>
      <p>${right} dari ${questions.length} jawaban benar. Batas lulus ${quiz.pass}.</p><div data-after class="stack"></div></div></section>
      <h2 style="margin:8px 0 14px">Pembahasan</h2>
      ${questions.map((q, i) => `<section class="q" aria-label="Pembahasan soal ${i + 1}"><h3 class="ask"><span class="no">${i + 1}.</span><span>${esc(q.prompt)}</span></h3><ul class="opts">${q.options.map((o, j) => {
        const key = j === q.answer, mine = j === a[i];
        const mark = key ? `<span class="m ok">${icon("check")}${mine ? "Jawabanmu benar" : "Jawaban benar"}</span>` : mine ? `<span class="m bad">${icon("x")}Jawabanmu</span>` : "";
        return `<li class="opt ${key ? "right" : mine ? "wrong" : ""}"><span class="l">${L[j]}</span><span class="t">${esc(o)}</span>${mark}</li>`; }).join("")}</ul>${q.explanation ? `<p class="why"><b>Kenapa?</b> ${esc(q.explanation)}</p>` : ""}</section>`).join("")}`;
    $("[data-after]", root).innerHTML = after(score, ok);
    $("[data-retry]", root)?.addEventListener("click", () => { form(); root.scrollIntoView(); $("input", root).focus({ preventScroll: true }); });
    scrollTo(0, root.getBoundingClientRect().top + scrollY - 90);
    $("#hasil", root).focus({ preventScroll: true });
  }
  form();
}
