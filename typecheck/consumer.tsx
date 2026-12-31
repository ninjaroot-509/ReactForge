import { Accordion, DataTable, Tabs, type AccordionItem, type Column, type TabItem } from 'reactforge';

type Person = { id: string; name: string };
const columns: Column<Person>[] = [{ id: 'name', header: 'Name', render: person => person.name }];
const table = <DataTable caption="People" columns={columns} rows={[{ id: '1', name: 'Ada' }]} rowKey={person => person.id} pageSize={10} />;
// @ts-expect-error pageSize must be numeric
const invalid = <DataTable caption="People" columns={columns} rows={[]} rowKey={(person: Person) => person.id} pageSize="ten" />;
void table;
void invalid;

const tabs: TabItem[] = [{ id: 'home', label: 'Home', content: 'Summary' }];
const tabGroup = <Tabs label="Dashboard" items={tabs} />;
void tabGroup;

const disclosures: AccordionItem[] = [{ id: "details", title: "Details", content: "More information" }];
const accordion = <Accordion label="Report" items={disclosures} />;
void accordion;
