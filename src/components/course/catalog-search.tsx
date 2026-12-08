"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";

const DEBOUNCE_MS = 300;

type Props = {
  /** The query currently in the URL. */
  value: string;
  onSearch: (query: string) => void;
};

export function CatalogSearch({ value, onSearch }: Props) {
  const [draft, setDraft] = useState(value);
  const [lastValue, setLastValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);

  // The URL changed from elsewhere (e.g. "Hapus filter"): show it in the box.
  // Skip when it is just our own trimmed draft coming back, so a trailing space survives.
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== draft.trim()) setDraft(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: string) {
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(next.trim()), DEBOUNCE_MS);
  }

  function clear() {
    clearTimeout(timer.current);
    setDraft("");
    onSearch("");
    // The clear button disappears with the text: keep the keyboard in the box.
    input.current?.focus();
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        onSearch(draft.trim());
      }}
      className="relative"
    >
      <label htmlFor="catalog-search" className="sr-only">
        Cari judul kelas
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={input}
        id="catalog-search"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Cari judul atau mapel, misalnya: Fisika, kelas 8"
        value={draft}
        onChange={(event) => update(event.target.value)}
        className="h-12 rounded-2xl pr-12 pl-10 text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {draft && (
        <button
          type="button"
          onClick={clear}
          aria-label="Hapus pencarian"
          className="absolute top-1/2 right-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-4" />
        </button>
      )}
    </form>
  );
}
