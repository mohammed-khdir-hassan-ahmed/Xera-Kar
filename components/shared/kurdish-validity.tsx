"use client";

import { useEffect } from "react";

type ControllableField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isControllable(el: EventTarget | null): el is ControllableField {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  );
}

/**
 * Turns browser-native HTML5 constraint validation popups (like Clerk's
 * `<input required>` "Please fill out this field.") into clean Central Kurdish
 * messages, or suppresses the browser bubble completely when we want inline
 * shadcn/Clerk FieldError styling instead.
 *
 * Here we suppress the ugly native orange browser popup (`e.preventDefault()`)
 * AND render a clean shadcn-styled Kurdish inline error message right under
 * the empty/invalid Clerk field until the user types into it!
 */
const ERROR_ATTR = "data-ku-invalid-msg";

function kurdishMessageFor(el: ControllableField): string {
  const v = el.validity;
  if (v.valueMissing) {
    if (el instanceof HTMLSelectElement) return "تکایە هەڵبژاردنێک دیاری بکە.";
    if (el instanceof HTMLInputElement) {
      if (el.type === "email" || el.name === "emailAddress" || el.name === "identifier") {
        return "تکایە ئیمەیڵەکەت بنووسە.";
      }
      if (el.type === "password" || el.name === "password") {
        return "تکایە وشەی نهێنی بنووسە.";
      }
      if (el.type === "tel") return "تکایە ژمارەی مۆبایل بنووسە.";
      if (el.type === "checkbox" || el.type === "radio") return "تکایە ئەم بژاردەیە دیاری بکە.";
    }
    return "تکایە ئەم خانەیە پڕبکەرەوە.";
  }
  if (v.typeMismatch) {
    if (el instanceof HTMLInputElement && el.type === "email") {
      return "تکایە ئیمەیڵێکی دروست بنووسە (بۆ نموونە: name@gmail.com).";
    }
    if (el instanceof HTMLInputElement && el.type === "url") {
      return "تکایە بەستەرێکی دروست بنووسە.";
    }
    return "تکایە زانیارییەکی دروست بنووسە.";
  }
  if (v.tooShort && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    return `تکایە لانیکەم ${el.minLength} پیت بنووسە.`;
  }
  if (v.tooLong && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    return `نابێت لە ${el.maxLength} پیت زیاتر بێت.`;
  }
  if (v.patternMismatch) return "تکایە بە شێوازی داواکراو پڕی بکەرەوە.";
  if (v.rangeUnderflow || v.rangeOverflow || v.stepMismatch || v.badInput) {
    return "تکایە بڕێکی دروست بنووسە.";
  }
  return "تکایە ئەم خانەیە بە دروستی پڕبکەرەوە.";
}

function clearInlineError(el: ControllableField) {
  el.removeAttribute("aria-invalid");
  const container = el.closest(".cl-formField") ?? el.parentElement;
  container?.querySelector(`[${ERROR_ATTR}]`)?.remove();
}

function hasClerkOwnFeedback(container: Element): boolean {
  return Boolean(
    container.querySelector(".cl-formFieldErrorText, .cl-formFieldWarningText"),
  );
}

function showInlineError(el: ControllableField, message: string) {
  clearInlineError(el);

  const container = el.closest(".cl-formField") ?? el.parentElement;
  if (!container || hasClerkOwnFeedback(container)) return;

  el.setAttribute("aria-invalid", "true");

  const p = document.createElement("div");
  p.setAttribute(ERROR_ATTR, "true");
  p.setAttribute("role", "alert");
  p.setAttribute("data-slot", "field-error");
  p.className = "mt-1.5 text-xs font-medium text-rose-600";
  p.textContent = message;
  container.appendChild(p);
}

export function KurdishValidityProvider() {
  useEffect(() => {
    const onInvalid = (event: Event) => {
      const target = event.target;
      if (!isControllable(target)) return;

      // Stop the ugly English/orange browser tooltip ("Please fill out this field.")
      event.preventDefault();

      const message = kurdishMessageFor(target);
      showInlineError(target, message);

      // Focus the first invalid field in the submitted form
      const form = target.form;
      const firstInvalid = form?.querySelector<ControllableField>(":invalid");
      if (!firstInvalid || firstInvalid === target) {
        target.focus();
      }
    };

    const onInput = (event: Event) => {
      const target = event.target;
      if (!isControllable(target)) return;
      target.setCustomValidity("");
      if (target.validity.valid) {
        clearInlineError(target);
      }
    };

    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onInput, true);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onInput, true);
    };
  }, []);

  return null;
}
