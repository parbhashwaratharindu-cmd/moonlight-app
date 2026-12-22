/* Messages / notifications drawer, the shared modal sheet (create post, edit profile, lightbox) and the toast. */
export function Drawer() {
  return <aside id="dr" aria-label="Panel"></aside>;
}

export function Modal() {
  return (
    <div className="modal" id="md">
      <div className="sheet" id="sh"></div>
    </div>
  );
}

export function Toast() {
  return <div id="toast" role="status"></div>;
}
