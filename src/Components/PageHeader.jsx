// Title area shown at the top of a page.
// Props: icon (an icon component), title, subtitle, and optional children (buttons).
function PageHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <header className="page-header">
      <div className="page-header-text">
        <h1>
          {Icon && <Icon size={26} className="page-header-icon" aria-hidden="true" />}
          {title}
        </h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </header>
  );
}

export default PageHeader;
