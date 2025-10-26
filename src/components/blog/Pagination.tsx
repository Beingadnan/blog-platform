"use client";

type Props = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({ page, pageCount, onPageChange }: Props) {
  if (pageCount <= 1) return null;
  
  const go = (p: number) => () => onPageChange(Math.min(Math.max(p, 1), pageCount));
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).slice(0, 10); // cap render to 10

  return (
    <div className="flex items-center justify-center gap-2 py-8">
      <button 
        className="text-sm text-muted-foreground hover:underline disabled:opacity-50 disabled:no-underline" 
        onClick={go(page - 1)} 
        disabled={page === 1}
      >
        ‹ Previous
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={go(p)}
          className={`h-8 w-8 rounded text-sm ${
            p === page 
              ? "bg-primary text-primary-foreground" 
              : "hover:bg-muted"
          }`}
        >
          {p}
        </button>
      ))}
      <button 
        className="text-sm text-muted-foreground hover:underline disabled:opacity-50 disabled:no-underline" 
        onClick={go(page + 1)} 
        disabled={page === pageCount}
      >
        Next ›
      </button>
    </div>
  );
}