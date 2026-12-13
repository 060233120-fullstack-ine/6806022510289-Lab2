// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(input instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  // 1. ล้างรายการเก่า
  list.replaceChildren();

  // 2. วนลูปสร้าง <li> ทีละชิ้น
  for (const item of current) {
    const li = document.createElement("li");

    // ข้อความสถานะ: "กล้อง · ว่าง" หรือ "โปรเจกเตอร์ · ก้องยืม"
    const span = document.createElement("span");
    const statusText =
      item.status === "available"
        ? "ว่าง"
        : item.status === "borrowed"
        ? `${item.borrowedBy ?? "มีผู้"}ยืม`
        : "ซ่อมบำรุง";
    span.textContent = `${item.name} · ${statusText}`;

    // ปุ่ม ยืม หรือ คืน
    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.dataset.id = String(item.id);
    if (item.status === "available") {
      actionBtn.textContent = "ยืม";
      actionBtn.dataset.action = "borrow";
    } else {
      actionBtn.textContent = "คืน";
      actionBtn.dataset.action = "return";
    }

    // ปุ่ม ลบ
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "ลบ";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.id = String(item.id);

    li.append(span, actionBtn, removeBtn);
    list.appendChild(li);
  }
};

// ---------- CP6 event ----------
// 1. ฟอร์มเพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

// 2. ปุ่มในรายการ (Event Delegation)
list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");