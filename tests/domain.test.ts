import { test } from "node:test";
import assert from "node:assert/strict";
import {
  available,
  convert,
  decide,
  quoteTotal,
  receive,
  recordReturn,
  seed,
  today,
  offset,
  validDate,
  type Quote,
  type State,
} from "../lib/domain.ts";
const date = offset(today(), 30);
const fresh = () => {
  const s = seed();
  s.events = [];
  s.products[0].stock = 200;
  return s;
};
function quote(s: State, id: string, qty: number, eventDate = date): Quote {
  return {
    id,
    name: "Boda " + id,
    customer: "Cliente ficticio",
    date: eventDate,
    guests: qty,
    branch: "Tulum",
    lines: [{ product: s.products[0].id, qty, unit: 19999 }],
    transport: 150000,
    setup: 250000,
    tax: 16,
    discount: 10,
    status: "Aprobada",
  };
}
test("shared stock rejects overselling and conversion is idempotent", () => {
  let s = fresh();
  s.quotes = [quote(s, "a", 80), quote(s, "b", 100), quote(s, "c", 21)];
  s = convert(convert(s, "a"), "b");
  assert.equal(available(s, s.products[0].id, date), 20);
  assert.throws(() => convert(s, "c"), /Stock insuficiente/);
  assert.equal(convert(s, "a"), s);
});
test("windows include preparation and cleaning; distant events reuse stock", () => {
  let s = fresh();
  s.quotes = [quote(s, "a", 200)];
  s = convert(s, "a");
  assert.equal(available(s, s.products[0].id, offset(date, 3)), 0);
  assert.equal(available(s, s.products[0].id, offset(date, 4)), 200);
});
test("peak simultaneous demand avoids adding sequential reservations", () => {
  let s = fresh();
  s.quotes = [quote(s, "a", 80), quote(s, "b", 100, offset(date, 5))];
  s = convert(convert(s, "a"), "b");
  assert.equal(available(s, s.products[0].id, date, offset(date, 5)), 100);
});
test("physical adjustments and date validation inform availability", () => {
  const s = fresh();
  const id = s.products[0].id;
  s.movements = [{ id: "m", product: id, delta: -10, note: "Conteo" }];
  assert.equal(available(s, id, date), 190);
  assert.equal(available(s, id, "2026-02-31"), 0);
  assert.equal(validDate("2028-02-29"), true);
});
test("return counts missing and damaged independently and queues approval once", () => {
  let s = seed();
  const e = s.events[0],
    l = e.lines[0],
    p = s.products.find((p) => p.id === l.product)!;
  assert.throws(() => recordReturn(s, e.id, l.product, 294, 295), /conteo/);
  s = recordReturn(s, e.id, l.product, 294, 4);
  const i = s.incidents[0];
  assert.equal(i.missing, 6);
  assert.equal(i.damaged, 4);
  assert.equal(i.amount, 6 * p.cost + 4 * Math.round(p.cost * 0.3));
  assert.equal(s.events[0].cost, e.cost + i.amount);
  assert.equal(s.approvals[0].status, "Pendiente");
  assert.equal(recordReturn(s, e.id, l.product, 294, 4), s);
});
test("receiving purchases requires approval and changes stock exactly once", () => {
  let s = fresh();
  const id = s.products[0].id;
  s.approvals = [
    {
      id: "p",
      ref: id,
      title: "Compra",
      kind: "purchase",
      qty: 40,
      amount: 40000,
      status: "Pendiente",
    },
  ];
  assert.equal(receive(s, "p"), s);
  s = decide(s, "p", true);
  assert.equal(decide(s, "p", false), s);
  s = receive(s, "p");
  assert.equal(available(s, id, date), 240);
  assert.equal(receive(s, "p"), s);
});
test("quote totals round in integer cents", () => {
  const q = quote(fresh(), "a", 2);
  assert.equal(quoteTotal(q), 459358);
});
test("demo tenant data has disjoint product and event identifiers", () => {
  const a = seed("maison"),
    b = seed("lino");
  assert.equal(a.products.length, 120);
  assert.equal(available(b, a.products[0].id, date), 0);
  assert.equal(
    a.events.some((e) => b.events.some((other) => other.id === e.id)),
    false,
  );
  assert.throws(() => convert(b, a.events[0].id), /Aprueba/);
});
