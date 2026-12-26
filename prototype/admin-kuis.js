const n = Math.min(DATA.lessons.length, Math.max(1, Number(params.get("n")) || 1));
const isNew = !S.quizzes[n];
let q = clone(S.quizzes[n] ?? { title: "Kuis " + DATA.lessons[n - 1].title.toLowerCase(), pass: 70, published: false, sample: false, questions: [] });
let open = null;      // indeks soal yang diedit, atau "new"
let confirming = null; // indeks soal yang menunggu konfirmasi hapus
let dirty = false;
const L = "ABCD";

$("#pertemuan").textContent = `Pertemuan ${n}: ${DATA.lessons[n - 1].title}`;
$("#f-judul").value = q.title;
$("#f-lulus").value = q.pass;
$("#f-terbit").checked = q.published;
$("#f-contoh").checked = q.sample;
const other = Object.keys(S.quizzes).map(Number).find((k) => k !== n && S.quizzes[k].sample);
$("#k-contoh").textContent = `${FREE_QUESTIONS} soal pertama tampil di halaman detail kelas tanpa login.` + (other ? ` Sekarang dipakai pertemuan ${other}, dan akan digantikan kuis ini.` : "");
const preview = () => { const a = $("#lihat"); a.hidden = !S.quizzes[n]?.published; a.href = "kuis.html?n=" + n; };
const touch = () => { dirty = true; $("#status").textContent = "Ada perubahan yang belum disimpan"; $("#galat").hidden = true; };
["f-judul", "f-lulus", "f-terbit", "f-contoh"].forEach((id) => $("#" + id).addEventListener("input", touch));
addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

const editor = (s, title) => `<form class="card stack" id="editor" novalidate style="gap:16px;border-color:var(--indigo)"><h3>${title}</h3>
  <div class="field"><label for="s-tanya">Pertanyaan</label><textarea id="s-tanya" rows="2">${esc(s.prompt)}</textarea></div>
  <fieldset class="stack"><legend class="lab" style="margin-bottom:8px">Pilihan jawaban. Tandai satu yang benar.</legend>${[0, 1, 2, 3].map((j) => `<div class="key"><label class="r"><input type="radio" name="kunci" value="${j}" aria-label="${L[j]} adalah jawaban benar" ${s.answer === j ? "checked" : ""}></label><label for="s-${j}" class="b">${L[j]}</label><input type="text" id="s-${j}" value="${esc(s.options[j] ?? "")}"></div>`).join("")}</fieldset>
  <div class="field"><label for="s-bahas">Penjelasan (opsional)</label><textarea id="s-bahas" rows="2">${esc(s.explanation ?? "")}</textarea><p class="small soft">Tampil setelah siswa mengirim jawaban.</p></div>
  <p class="note err" role="alert" hidden></p>
  <div class="row" style="justify-content:flex-end"><button class="btn quiet" type="button" data-do="cancel">Batal</button><button class="btn">Pakai soal ini</button></div></form>`;

function render() {
  const c = q.questions.length;
  $("#jumlah").textContent = `${c} dari maksimal ${MAX_Q} soal`;
  $("#soal").innerHTML = c || open === "new" ? `<ol class="stack">${q.questions.map((s, i) => open === i ? `<li>${editor(s, "Ubah soal " + (i + 1))}</li>` : `<li class="card arow" style="padding:14px 16px"><div><p class="b">${i + 1}. ${esc(s.prompt)}</p><p class="small ok">Kunci ${L[s.answer]}: ${esc(s.options[s.answer])}</p></div>${confirming === i
    ? `<div class="stack" style="gap:6px"><p class="small">Hapus soal ini?</p><div class="row"><button class="btn line" type="button" data-do="keep">Batal</button><button class="btn line danger" type="button" data-do="remove" data-i="${i}">Hapus</button></div></div>`
    : `<div class="row" style="gap:2px"><button class="btn quiet icon" type="button" data-do="up" data-i="${i}" aria-label="Naikkan soal ${i + 1}" ${i === 0 || open !== null ? "disabled" : ""}>${icon("up")}</button><button class="btn quiet icon" type="button" data-do="down" data-i="${i}" aria-label="Turunkan soal ${i + 1}" ${i === c - 1 || open !== null ? "disabled" : ""}>${icon("down")}</button><button class="btn quiet icon" type="button" data-do="edit" data-i="${i}" aria-label="Ubah soal ${i + 1}" ${open !== null ? "disabled" : ""}>${icon("edit")}</button><button class="btn quiet icon danger" type="button" data-do="ask" data-i="${i}" aria-label="Hapus soal ${i + 1}" ${open !== null ? "disabled" : ""}>${icon("trash")}</button></div>`}</li>`).join("")}</ol>`
    : `<div class="empty"><h3>Belum ada soal</h3><p class="small">Tulis minimal ${MIN_Q} soal supaya kuis bisa diterbitkan. Kuis boleh disimpan dulu walau belum lengkap.</p></div>`;
  $("#tambah").innerHTML = open === "new" ? editor({ prompt: "", options: [], answer: null }, "Soal " + (c + 1))
    : c >= MAX_Q ? `<p class="small">Sudah ${MAX_Q} soal, jumlah maksimal untuk satu kuis.</p>`
    : `<button class="btn line full" type="button" data-do="new" ${open !== null ? "disabled" : ""}>${icon("plus")}Tambah soal</button>`;
}

const focusOn = (sel) => ($(sel) && !$(sel).disabled ? $(sel) : $("#h-soal")).focus();
$("#h-soal").closest("section").addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const i = Number(b.dataset.i), act = b.dataset.do;
  if (act === "new" || act === "edit") { open = act === "new" ? "new" : i; confirming = null; render(); return focusOn("#s-tanya"); }
  if (act === "cancel") { const was = open; open = null; render(); return focusOn(was === "new" ? "[data-do=new]" : `[data-do=edit][data-i="${was}"]`); }
  if (act === "ask") { confirming = i; render(); return focusOn("[data-do=keep]"); }
  if (act === "keep") { const was = confirming; confirming = null; render(); return focusOn(`[data-do=ask][data-i="${was}"]`); }
  if (act === "remove") { q.questions.splice(i, 1); confirming = null; touch(); render(); return focusOn("#h-soal"); }
  const to = act === "up" ? i - 1 : i + 1;
  [q.questions[i], q.questions[to]] = [q.questions[to], q.questions[i]];
  confirming = null; touch(); render(); focusOn(`[data-do=${act}][data-i="${to}"]`);
});
$("#h-soal").closest("section").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, prompt = $("#s-tanya", f).value.trim(), options = [0, 1, 2, 3].map((j) => $("#s-" + j, f).value.trim());
  const key = new FormData(f).get("kunci"), blank = options.findIndex((o) => !o);
  const [msg, at] = !prompt ? ["Tulis pertanyaannya dulu.", "#s-tanya"]
    : blank >= 0 ? [`Pilihan ${L[blank]} masih kosong.`, "#s-" + blank]
    : new Set(options).size < 4 ? ["Ada pilihan yang isinya sama. Bedakan supaya jawabannya tidak rancu.", "#s-0"]
    : key === null ? ["Tandai satu jawaban yang benar.", "[name=kunci]"] : [];
  if (msg) { const a = $("[role=alert]", f); a.textContent = msg; a.hidden = false; return $(at, f).focus(); }
  const s = { prompt, options, answer: Number(key), explanation: $("#s-bahas", f).value.trim() };
  const was = open;
  if (open === "new") q.questions.push(s); else q.questions[open] = s;
  open = null; touch(); render(); focusOn(was === "new" ? "[data-do=new]" : `[data-do=edit][data-i="${was}"]`);
});

$("#simpan").addEventListener("click", () => {
  const title = $("#f-judul").value.trim(), raw = $("#f-lulus").value, pass = Number(raw);
  const badTitle = !title, badPass = raw === "" || !Number.isInteger(pass) || pass < 0 || pass > 100;
  $("#e-judul").textContent = badTitle ? "Judul kuis wajib diisi." : "";
  $("#e-lulus").textContent = badPass ? "Isi angka bulat dari 0 sampai 100." : "";
  $("#f-judul").setAttribute("aria-invalid", badTitle); $("#f-lulus").setAttribute("aria-invalid", badPass);
  if (badTitle || badPass) return $(badTitle ? "#f-judul" : "#f-lulus").focus();
  const fail = (t) => { $("#galat").textContent = t; $("#galat").hidden = false; };
  if (open !== null) return fail("Selesaikan atau batalkan soal yang sedang diedit dulu.");
  const published = $("#f-terbit").checked, sample = $("#f-contoh").checked, c = q.questions.length;
  if (published && c < MIN_Q) return fail(`Kuis baru punya ${c} soal. Tambah ${MIN_Q - c} soal lagi, atau matikan "Terbitkan kuis" untuk menyimpannya dulu.`);
  $("#galat").hidden = true;
  if (sample) Object.values(S.quizzes).forEach((x) => { x.sample = false; });
  q = { ...q, title, pass, published, sample };
  S.quizzes[n] = clone(q); save(); dirty = false; preview();
  $("#status").textContent = published ? "Tersimpan dan terbit" : "Tersimpan, belum tampil ke siswa";
  toast(published ? "Kuis tersimpan dan terbit." : "Kuis tersimpan sebagai tersembunyi.");
});
if (isNew) $("#status").textContent = "Kuis baru, belum disimpan";
preview(); render();
