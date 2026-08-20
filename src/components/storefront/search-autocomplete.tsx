"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, ArrowRight } from "lucide-react";
import { formatVnd } from "@/shared/format";

interface SuggestionItem {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  imageUrl: string;
  minPrice: number;
  effectivePrice: number;
  isDiscounted: boolean;
  discountPercentage: number;
  totalStock: number;
}

interface SearchAutocompleteProps {
  initialQuery?: string;
  isMobileModal?: boolean;
  onCloseMobileModal?: () => void;
  className?: string;
}

export function SearchAutocomplete({
  initialQuery = "",
  isMobileModal = false,
  onCloseMobileModal,
  className = "",
}: SearchAutocompleteProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input automatically on mobile modal
  useEffect(() => {
    if (isMobileModal && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isMobileModal]);

  // Debounced search suggestion fetch
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items || []);
          setIsOpen(true);
        }
      } catch (err) {
        console.error("Failed to fetch suggestions", err);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    if (onCloseMobileModal) onCloseMobileModal();
    router.push(`/tim-kiem?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectSuggestion = (slug: string) => {
    setIsOpen(false);
    if (onCloseMobileModal) onCloseMobileModal();
    router.push(`/san-pham/${slug}`);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center w-full">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen && e.target.value.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder="Tìm nồi chảo, máy xay, bát đĩa..."
          className="w-full pl-10 pr-10 py-2.5 bg-muted/60 hover:bg-muted focus:bg-background border border-border rounded-xl text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
        <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

        {isLoading ? (
          <Loader2 className="w-4 h-4 text-muted-foreground animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full hover:bg-muted"
            aria-label="Xóa từ khóa"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </form>

      {/* Autocomplete Dropdown */}
      {isOpen && (suggestions.length > 0 || (query.trim().length >= 2 && !isLoading)) && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden divide-y divide-border animate-in fade-in zoom-in-95 duration-150 max-h-[70vh] overflow-y-auto">
          {suggestions.length > 0 ? (
            <>
              <div className="p-2 space-y-1">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelectSuggestion(item.slug)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-primary-surface text-left transition-colors group"
                  >
                    <div className="w-12 h-12 rounded-lg bg-muted border border-border/50 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Search className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground truncate">{item.categoryName}</p>
                      <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-bold text-accent">
                          {formatVnd(item.effectivePrice)}
                        </span>
                        {item.isDiscounted && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatVnd(item.minPrice)}
                          </span>
                        )}
                        {item.totalStock === 0 && (
                          <span className="text-[11px] font-medium text-destructive bg-destructive-surface px-1.5 py-0.5 rounded">
                            Hết hàng
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className="p-2.5 bg-muted/40 text-center">
                <button
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <span>Xem tất cả kết quả cho &quot;{query.trim()}&quot;</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Không tìm thấy gợi ý cho &quot;{query.trim()}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
