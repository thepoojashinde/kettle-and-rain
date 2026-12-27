"use client";

import React, { useEffect, useRef, useState } from "react";

interface NotebookModalProps {
  isOpen: boolean;
  initialText: string;
  isNight: boolean;
  onSave: (text: string) => void;
  onClose: () => void;
}

const MAX_LENGTH = 90;

export function NotebookModal({
  isOpen,
  initialText,
  isNight,
  onSave,
  onClose,
}: NotebookModalProps) {
  const [draft, setDraft] = useState(initialText);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(initialText);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, initialText]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft.trim());
    onClose();
  };

  const handleClear = () => {
    setDraft("");
    onSave("");
    onClose();
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{
        backgroundColor: isNight
          ? "rgba(18, 20, 36, 0.56)"
          : "rgba(62, 46, 35, 0.28)",
        backdropFilter: "blur(6px)",
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebook-modal-title"
    >
      <div
        className="modal-card relative w-full max-w-md overflow-hidden rounded-[22px] border border-[#D8C7B2] bg-[#FCF7EE] px-7 pb-6 pt-7 shadow-[0_24px_64px_rgba(48,34,24,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tiny bookmark ribbon accent */}
        <div
          className="absolute right-8 top-0 h-8 w-5 rounded-b-sm bg-[#C97A63] shadow-sm"
          aria-hidden="true"
        />

        {/* Subtle close icon */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notebook"
          className="absolute right-4 top-3.5 rounded-full p-1.5 text-[#8E7664] transition hover:bg-[#EFE4D4] hover:text-[#4F3E31]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <line x1="4" y1="4" x2="12" y2="12" />
            <line x1="12" y1="4" x2="4" y2="12" />
          </svg>
        </button>

        <p
          id="notebook-modal-title"
          className="font-serif text-[19px] font-medium tracking-[-0.01em] text-[#513F32]"
        >
          A quiet line for today
        </p>
        <p className="mt-1 text-[13px] text-[#8E7866]">
          Saved gently on this desk, just for you.
        </p>

        <form onSubmit={handleSubmit} className="mt-5">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, MAX_LENGTH))}
              placeholder="Take things slowly today…"
              maxLength={MAX_LENGTH}
              style={{ fontFamily: "var(--font-caveat), cursive" }}
              className="w-full border-b-2 border-[#DECDB8] bg-transparent pb-2 pt-1 text-[24px] leading-snug text-[#4B3A2E] placeholder-[#BCA995] transition-colors focus:border-[#9A7E64] focus:outline-none"
            />
            <span className="mt-1.5 block text-right text-[11px] tabular-nums text-[#AA9480]">
              {draft.length}/{MAX_LENGTH}
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between">
            {initialText ? (
              <button
                type="button"
                onClick={handleClear}
                className="rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#9A7E68] transition hover:bg-[#EFE4D4] hover:text-[#5F4B3C]"
              >
                Clear page
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-1.5 text-[13px] font-medium text-[#7C6553] transition hover:bg-[#EFE4D4]"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#8D9C87] px-5 py-1.5 text-[13px] font-medium text-[#FCF9F3] shadow-sm transition hover:bg-[#7A8B74] active:scale-[0.98]"
              >
                Keep line
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
