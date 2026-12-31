import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BarChart } from '../src/BarChart';
import { Modal } from '../src/Modal';
import { TextField } from '../src/TextField';
import { Tabs } from '../src/Tabs';
import { Accordion } from '../src/Accordion';
import { DateRange } from '../src/DateRange';
import { SearchableSelect } from '../src/SearchableSelect';
import { KpiCard } from '../src/KpiCard';
import { Drawer } from '../src/Drawer';
import { SidebarNav } from '../src/SidebarNav';
import '../src/tokens.css';
function Example() {
  const [open, setOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [optionAvailable, setOptionAvailable] = useState(true);
  const [optionDisabled, setOptionDisabled] = useState(false);
  const modalFocus = useRef<HTMLButtonElement>(null);
  const drawerFocus = useRef<HTMLButtonElement>(null);
  return <div id="theme" data-form-open={formOpen} style={{ background: 'var(--rf-color-surface)' }}>
    <div id="kpi-container" style={{width: 200}}><KpiCard label="AnExceptionallyLongUnbrokenKeyPerformanceIndicatorLabel" value="1234567890123456789012345678901234567890" context="AnExceptionallyLongUnbrokenContextThatNeedsToWrap" /></div>
    <div id="chart-container" style={{width: 280}}><BarChart title="Revenue" items={[{label: "InternationalRevenueWithAnUnbrokenLabel", value: 1234567890}]} /></div>
    <SidebarNav label="Main" items={[{ label: 'Home', href: '#home', current: true }, { label: 'AnExceptionallyLongUnbrokenNavigationItemThatMustFitSmallScreens', href: '#long' }]} />
    <button id="open" onClick={() => setOpen(true)}>Open dialog</button>
    <Modal open={open} title="Example" initialFocusRef={modalFocus} onClose={() => setOpen(false)}><button id="close" onClick={() => setOpen(false)}>Close</button><button id="modal-focus" ref={modalFocus}>Initial</button><a href="#details">Details</a></Modal>
    <button id="open-drawer" onClick={() => setDrawerOpen(true)}>Open drawer</button>
    <Drawer open={drawerOpen} title="Drawer" initialFocusRef={drawerFocus} onClose={() => setDrawerOpen(false)}><button id="drawer-close" onClick={() => setDrawerOpen(false)}>Close</button><button id="drawer-focus" ref={drawerFocus}>Initial</button></Drawer>
    <button id="open-form-modal" onClick={() => setFormOpen(true)}>Open form dialog</button>
    <Modal open={formOpen} title="Form" onClose={() => setFormOpen(false)}><form method="dialog"><button id="native-close" type="submit">Done</button></form></Modal>
    <div id="narrow-text" style={{width: 180}}><TextField label="AnExceptionallyLongUnbrokenFieldLabelThatMustWrap" description="https://example.test/a-very-long-unbroken-help-url-that-should-wrap" error="AnExceptionallyLongUnbrokenErrorMessageThatMustAlsoWrap" /></div>
    <div id="narrow-date" style={{width: 180}}><DateRange legend="AnExceptionallyLongUnbrokenDateRangeLegendThatMustWrap" startLabel="Start" endLabel="End" value={{start: '', end: ''}} onChange={() => {}} /></div>
    <div id="narrow-select" style={{width: 180}}><SearchableSelect label="AnExceptionallyLongUnbrokenSelectLabelThatMustWrap" searchLabel="Search" options={[]} noResultsMessage="AnExceptionallyLongUnbrokenEmptyMessageThatMustWrap" value="" onChange={() => {}} /></div>
    <div id="narrow-select-options" style={{width: 180}}><SearchableSelect label="Select" searchLabel="Search" options={[{value: 'a', label: 'LongLabelThatShouldNotWidenTheField'}]} value="" onChange={() => {}} /></div>
    <div id="tabs-container" style={{width: 200}}><Tabs label="Reports" items={[
      {id: 'week', label: 'This week', content: <p>Weekly report</p>},
      {id: 'disabled', label: 'Unavailable', content: <p>Unavailable</p>, disabled: true},
      {id: 'month', label: 'This month', content: <p>Monthly report</p>},
    ]} /></div>
    <div id="accordion-container" style={{width: 200}}><Accordion label="Filters" items={[
      {id: 'period', title: 'Period', content: <p>Period options</p>, defaultOpen: true},
      {id: 'status', title: 'StatusWithAnExceptionallyLongUnbrokenLabelThatShouldWrap', content: <p>Status options</p>},
    ]} /></div>
    <button id="toggle-option" onClick={() => setOptionAvailable(!optionAvailable)}>Toggle option</button>
    <button id="toggle-option-disabled" onClick={() => setOptionDisabled(!optionDisabled)}>Toggle option disabled</button>
    <form id="missing-selection-form"><SearchableSelect label="Location" searchLabel="Search locations" name="location" options={optionAvailable ? [{value: 'ht', label: 'Haïti', disabled: optionDisabled}] : []} value="ht" onChange={() => {}} /></form>
  </div>;
}
createRoot(document.getElementById('root')!).render(<Example />);
