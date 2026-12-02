// UI wiring for Recurring Charge Detector. The file is read in the browser and never uploaded.
import { $, money, num, readForm, readFile, onInput, kpis, table, parseCSV, ready } from './ui.js';
import { findRecurring, readCharges } from './calc.js';

const form = $('#inputs');

function render() {
  const { csv } = readForm(form);
  const charges = readCharges(parseCSV(csv).slice(1));
  const r = findRecurring(charges);
  const top = r.series[0];

  kpis($('#kpis'), [
    { label: 'Recurring charges found', value: num(r.series.length), tone: 'main' },
    { label: 'Yearly cost', value: money(r.total) },
    { label: 'Per month, on average', value: money(r.total / 12) },
    { label: 'Charges read', value: num(charges.length) },
  ]);

  $('#verdict').textContent = top
    ? `${r.series.length} recurring charges add up to ${money(r.total)} a year. The largest is ${top.merchant} at ${money(top.yearly)} a year.`
    : 'No recurring charges found. A subscription needs at least three charges at a steady gap.';

  table($('#table'), ['Merchant', 'Cadence', 'Typical amount', 'Yearly cost', 'Last charge', 'Next expected'],
    r.series.map((s) => [s.merchant, s.cadence, money(s.typical), money(s.yearly), s.last, s.next]),
    { num: [2, 3] });
}

$('#file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  form.elements.csv.value = await readFile(file);
  render();
});

onInput(form, render);
render();
ready();
