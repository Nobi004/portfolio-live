// Section jump links for case studies. Every section is always visible; these plain
// anchors scroll to each one. (Next.js <Link> changes the hash with pushState, which
// never updates :target, so the old tab-hiding approach showed only the first section.)
export function CaseTabs({ tabs }: { tabs: Array<{ id: string; label: string }> }) {
  return (
    <nav aria-label="Case study sections" className="segmented-tabs">
      {tabs.map((t) => (
        <a key={t.id} href={`#${t.id}`} className="segmented-tab">
          {t.label}
        </a>
      ))}
    </nav>
  );
}
