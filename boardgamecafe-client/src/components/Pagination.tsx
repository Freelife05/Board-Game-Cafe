interface Props {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | '...')[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="page-btn" disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">←</button>
      {pages.map((p, i) =>
        p === '...'
          ? <span key={`gap-${i}`} className="page-gap">…</span>
          : <button key={p} className={`page-btn${p === page ? ' is-active' : ''}`} onClick={() => onPageChange(p)} aria-current={p === page ? 'page' : undefined}>{p}</button>
      )}
      <button className="page-btn" disabled={page === totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next page">→</button>
    </nav>
  );
}
