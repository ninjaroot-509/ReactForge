import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Modal } from '../src/Modal';
import { SidebarNav } from '../src/SidebarNav';
import '../src/tokens.css';
function Example() {
  const [open, setOpen] = useState(false);
  return <div id="theme" style={{ background: 'var(--rf-color-surface)' }}>
    <SidebarNav label="Main" items={[{ label: 'Home', href: '#home', current: true }]} />
    <button id="open" onClick={() => setOpen(true)}>Open dialog</button>
    <Modal open={open} title="Example" onClose={() => setOpen(false)}><button id="close" onClick={() => setOpen(false)}>Close</button><a href="#details">Details</a></Modal>
  </div>;
}
createRoot(document.getElementById('root')!).render(<Example />);
