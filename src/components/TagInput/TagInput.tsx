import { useState, type KeyboardEvent } from 'react';
import { useT } from '../../store/i18nStore';

interface TagInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  max?: number;
}

export default function TagInput({
  value,
  onChange,
  suggestions = [],
  max = 10,
}: TagInputProps) {
  const t = useT();
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const v = raw.trim();
    if (!v || v.length > 24) return;
    if (value.includes(v)) return;
    if (value.length >= max) return;
    onChange([...value, v]);
    setDraft('');
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && !draft && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  const freeSuggestions = suggestions.filter(
    (s) => !value.includes(s) && (!draft || s.toLowerCase().includes(draft.toLowerCase()))
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-cream-300 dark:border-ink-700 py-2 focus-within:border-ink-900 dark:focus-within:border-cream-50 transition">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 text-xs px-2 py-0.5"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="opacity-70 hover:opacity-100"
              aria-label={`remove ${tag}`}
            >
              ✕
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          onBlur={() => draft && addTag(draft)}
          placeholder={value.length === 0 ? t('tags.placeholder') : ''}
          maxLength={24}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-ink-900 dark:text-cream-50 placeholder:text-ink-400 dark:placeholder:text-ink-500"
        />
      </div>

      {freeSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] uppercase tracking-widest text-ink-400 dark:text-ink-500 mr-1 self-center">
            {t('tags.suggestions')}
          </span>
          {freeSuggestions.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="text-xs border border-cream-300 dark:border-ink-700 px-2 py-0.5 hover:bg-cream-100 dark:hover:bg-ink-700 transition text-ink-600 dark:text-cream-100"
            >
              + {s}
            </button>
          ))}
        </div>
      )}

      <p className="text-[11px] text-ink-400 dark:text-ink-500">{t('tags.hint')}</p>
    </div>
  );
}
