"use strict";
const NAMES = ["A", "B", "Cin"];
const state = { A: 0, B: 0, Cin: 0 };

// Data structure: Map from key "A,B,Cin" to the output row
const table = new Map();
for (let k = 0; k < 8; k++) {
  const a = (k >> 2) & 1, b = (k >> 1) & 1, c = k & 1;
  table.set(`${a},${b},${c}`, { a, b, c, sum: a ^ b ^ c, cout: (a & b) | (c & (a ^ b)) });
}

const $ = id => document.getElementById(id);

function build() {
  $("inputs").innerHTML = NAMES.map(n =>
    `<button class="sw" id="sw-${n}" aria-pressed="false"><span>${n}</span><b>0</b></button>`).join("");
  NAMES.forEach(n => $("sw-" + n).onclick = () => { state[n] ^= 1; render(); });
  let h = "<tr><th>A</th><th>B</th><th>Cin</th><th class='o'>Sum</th><th>Cout</th></tr>";
  [...table.values()].forEach((r, i) => {
    h += `<tr id="row-${i}"><td data-i="A">${r.a}</td><td data-i="B">${r.b}</td><td data-i="Cin">${r.c}</td><td class="o" data-i="S">${r.sum}</td><td data-i="C">${r.cout}</td></tr>`;
  });
  $("tt").innerHTML = h;
}

function describe(r) {
  const ones = r.a + r.b + r.c;
  const active = NAMES.filter(n => state[n]);
  let why;
  if (ones === 0) why = "All three inputs are 0, so nothing is added. Sum = 0 and Cout = 0.";
  else {
    const list = active.join(" + ");
    const word = ones === 1 ? "Only one input" : ones === 2 ? "Two inputs" : "All three inputs";
    why = `${word} (${list}) ${ones === 1 ? "is" : "are"} 1, so the total is ${ones}, which is <b>${ones.toString(2).padStart(2, "0")}</b> in binary.`;
    why += ` The right bit is the Sum (${r.sum}) and the left bit is the Carry out (${r.cout}).`;
  }
  const rule = `<p class="eq">${state.A} + ${state.B} + ${state.Cin} = ${ones} → Cout ${r.cout}, Sum ${r.sum}</p>`;
  const tip = `Sum is 1 when an <b>odd</b> number of inputs are 1; Cout is 1 when <b>two or more</b> inputs are 1.`;
  return `<p>${why}</p>${rule}<p>${tip}</p>`;
}

function render() {
  const r = table.get(`${state.A},${state.B},${state.Cin}`);
  NAMES.forEach(n => {
    const b = $("sw-" + n);
    b.classList.toggle("on", !!state[n]);
    b.setAttribute("aria-pressed", state[n] ? "true" : "false");
    b.querySelector("b").textContent = state[n];
  });
  $("vs").textContent = r.sum; $("vc").textContent = r.cout;
  $("rs").classList.toggle("on", !!r.sum);
  $("rc").classList.toggle("on", !!r.cout);
  $("explain").innerHTML = describe(r);
  [...table.keys()].forEach((key, i) => {
    const row = $("row-" + i), on = key === `${state.A},${state.B},${state.Cin}`;
    row.classList.toggle("cur", on);
    row.querySelectorAll("td").forEach(td => {
      const t = td.dataset.i;
      td.classList.toggle("hit", on && ((t === "S" && r.sum) || (t === "C" && r.cout) || (NAMES.includes(t) && state[t])));
    });
  });
}
build(); render();
