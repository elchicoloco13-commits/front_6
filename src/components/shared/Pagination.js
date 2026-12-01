export default function Pagination({
  page,
  totalPages,
  onChange,
  className,
  buttonClassName,
  pageInfoClassName,
  previousLabel = "← Previous",
  nextLabel = "Next →",
  renderPageInfo = ({ page: currentPage, totalPages: pageCount }) => (
    <>
      Page <strong>{currentPage}</strong> of <strong>{pageCount}</strong>
    </>
  ),
}) {
  if (totalPages <= 1) return null;

  return (
    <nav className={className}>
      <button
        type="button"
        className={buttonClassName}
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
      >
        {previousLabel}
      </button>
      <span className={pageInfoClassName}>
        {renderPageInfo({ page, totalPages })}
      </span>
      <button
        type="button"
        className={buttonClassName}
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
      >
        {nextLabel}
      </button>
    </nav>
  );
}
