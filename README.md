# ReactForge

Bibliothèque de composants dashboard React sous licence MIT. Le premier composant est un tableau accessible avec tri au clavier et tokens clair/sombre. Les autres composants du plan restent à construire.

## Développement

Node.js 22.13+ ou 24+ est requis. Le test navigateur utilise Chrome ou Chromium déjà installé ; définissez `CHROME_PATH` si son emplacement ne figure pas parmi les chemins usuels.

```sh
npm ci
node --test setup.test.mjs
npm test
npm run test:browser
npm run build
```

## DataTable

Fournissez une légende, des lignes avec une clé stable et des colonnes avec un identifiant unique. Une colonne devient triable quand elle fournit `compare`. Le tri est stable pour les valeurs égales ; activer le bouton de l'en-tête inverse le sens. Les boutons sont accessibles au clavier et `aria-sort` indique le tri actif. Une région nommée et accessible au clavier permet de faire défiler horizontalement les tables larges.

```tsx
import { DataTable } from './src';

const columns = [{
  id: 'name', header: 'Name',
  render: (person: { id: string; name: string }) => person.name,
  compare: (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name),
}];
<DataTable caption="People" columns={columns} rows={people} rowKey={(person) => person.id} />;
```

Le build produit `dist/reactforge.js`, `dist/reactforge.css` et les déclarations TypeScript dans `dist/` ; chargez la feuille de style avec le composant. Définissez `data-rf-theme="dark"` sur un ancêtre pour le thème sombre, ou surchargez les variables CSS `--rf-*`.

Pour activer le filtrage, passez `filter={{ label: 'Filter people', matches: (person, query) => person.name.toLowerCase().includes(query.toLowerCase()) }}`. Le libellé nomme le champ de recherche ; `matches` définit les règles de correspondance. Le tri reste actif pendant le filtrage.

Passez `pageSize={10}` pour afficher des commandes de pagination. Le tri et le filtre s'appliquent avant la pagination ; une taille invalide désactive celle-ci. Le filtre ramène à la première page et la page est ajustée si les lignes diminuent.

Pour traduire les commandes et leur nom accessible, utilisez par exemple :

```tsx
paginationLabels={{
  navigation: 'Pagination des personnes', previous: 'Précédent', next: 'Suivant',
  page: (current, total) => `Page ${current} sur ${total}`,
}}
```

Chaque libellé est facultatif et conserve sa valeur anglaise par défaut ; `page` reçoit le numéro de page à partir de 1 et le nombre total de pages.

Pour des données asynchrones, passez `state={{ status: 'loading', message: 'Loading…' }}` ou `state={{ status: 'error', message: 'Failed', onRetry: reload, retryLabel: 'Retry' }}`. Les lignes précédentes sont masquées pendant ces états ; retirez `state` une fois les données disponibles.

## SearchableSelect

La recherche ignore les accents des lettres latines sans modifier les libellés ou les valeurs.

`SearchableSelect` utilise un champ de recherche et une liste native distincts, tous deux accessibles au clavier. Fournissez des valeurs uniques non vides, un libellé pour chaque contrôle, la valeur sélectionnée et `onChange`. La valeur vide représente l'absence de sélection. Si une valeur sélectionnée disparaît des options ou devient désactivée, elle reste visible comme indisponible et le contrôle devient invalide jusqu'à correction ; `missingSelectionMessage` personnalise ce message.

```tsx
<SearchableSelect label="Country" searchLabel="Search countries" options={countries} value={country} onChange={setCountry} />
```

La sélection reste visible si le filtre ne la contient pas. Les options peuvent être désactivées avec `disabled`.

Pour un formulaire HTML, `name` inclut la valeur sélectionnée dans les données soumises, `required` active la validation native et `disabled` désactive les deux contrôles.

## DateRange

`DateRange` utilise deux champs natifs contrôlés ; les dates sont des chaînes `YYYY-MM-DD` ou vides. Les valeurs invalides, hors bornes ou inversées sont signalées. `min` et `max` sont facultatifs et doivent être des dates valides ; les messages peuvent être personnalisés. Le parent reste responsable de refuser une plage invalide à la soumission. Pour inclure les champs dans un formulaire HTML, fournissez `startName` et `endName`.

```tsx
<DateRange legend="Period" startLabel="Start" endLabel="End" value={period} onChange={setPeriod} />
```

## TextField

`TextField` associe son libellé, sa description facultative et son message d'erreur au champ. Les attributs HTML comme `name`, `type`, `required` et `disabled` sont transmis à l'entrée. `aria-describedby` permet d'ajouter des descriptions externes aux indications intégrées. La validation et l'annonce des erreurs après soumission restent à la charge du formulaire.

```tsx
<TextField label="Email" name="email" type="email" description="Work email" error={emailError} />
```

## KpiCard

`KpiCard` présente une mesure et son contexte facultatif dans une région nommée. Formatez la valeur et le contexte dans la langue de votre application. Pour une valeur `null` ou `undefined`, le texte « No data » est affiché ; personnalisez-le avec `missingValueLabel`. La valeur numérique zéro reste affichée.

```tsx
<KpiCard label="Revenue" value={null} missingValueLabel="Aucune donnée" context="Mise à jour en attente" />
```

## Plan de travail

Stack : React, TypeScript, Vite, Storybook, Vitest, Playwright. Objectif : bibliothèque de composants dashboard avec DataTable (filtres, tri, pagination), date range, select recherche, formulaires, modal/drawer, sidebar/layout/KPI, graphiques accessibles et états loading/empty/error. Le MVP prévoit des design tokens et une DataTable accessible, documentée et testée. Les composants indépendants seront ajoutés progressivement.

Critère de validation du MVP : trier au clavier et vérifier l'ordre des lignes et le focus.

## Modal

`Modal` est contrôlée par `open`. Fournissez un titre, une fonction `onClose` qui met `open` à `false`, et un bouton de fermeture dans le contenu. La boîte native `showModal()` confine le focus ; Échap appelle `onClose` et la fermeture rend le focus à l'élément actif précédent. Passez `initialFocusRef` pour choisir un contrôle initial dans la modale ; sinon le navigateur choisit le focus initial.

```tsx
<Modal open={open} title="Confirm" onClose={() => setOpen(false)}>
  <button onClick={() => setOpen(false)}>Close</button>
</Modal>
```

## Drawer

`Drawer` réutilise le comportement de `Modal` dans un panneau latéral. Passez `side="left"` pour l'ancrer à gauche ; le côté droit est utilisé par défaut. Fournissez un bouton de fermeture, et utilisez `initialFocusRef` si un contrôle précis doit recevoir le focus. Le panneau s'adapte à la largeur de l'écran.

```tsx
<Drawer open={open} title="Filters" onClose={() => setOpen(false)}>
  <button onClick={() => setOpen(false)}>Close</button>
</Drawer>
```

## BarChart

`BarChart` affiche des valeurs finies et positives ou nulles avec un tableau accessible reprenant les mêmes données. Les valeurs négatives ou non finies affichent un message d'erreur ; une liste vide affiche un état vide. Les textes et `formatValue` peuvent être adaptés à la langue et aux unités.

```tsx
<BarChart title="Sales" items={[{ label: 'East', value: 12 }, { label: 'West', value: 0 }]} />
```

## SidebarNav

`SidebarNav` présente des liens natifs, en colonne sur grand écran et dans un panneau modal sur petit écran. Marquez la page active avec `current: true`. Les libellés d'ouverture et de fermeture peuvent être traduits. Sur mobile, Échap ferme le panneau et le focus revient au bouton d'ouverture ; la navigation vers un lien reste gérée par le navigateur.

```tsx
<SidebarNav label="Main navigation" items={[{ label: 'Home', href: '/', current: true }, { label: 'Reports', href: '/reports' }]} />
```

## DashboardGrid

`DashboardGrid` compose les cartes et graphiques dans une grille qui s'adapte à l'espace disponible. L'ordre visuel suit l'ordre des éléments fournis, qui reste aussi l'ordre de lecture et de tabulation. Choisissez un libellé décrivant le groupe.

```tsx
<DashboardGrid label="Overview">
  <KpiCard label="Orders" value={42} />
  <BarChart title="Sales" items={[{ label: 'East', value: 12 }]} />
</DashboardGrid>
```

## Tabs

`Tabs` affiche une section à la fois. Fournissez un libellé pour le groupe et des éléments aux identifiants uniques ; une entrée peut être désactivée. Les flèches gauche/droite, Home et End déplacent le focus et activent l'onglet correspondant. Les panneaux restent montés lorsqu'ils sont masqués. Si aucun onglet n'est activable, le composant ne rend rien.

```tsx
<Tabs label="Dashboard" items={[
  { id: 'overview', label: 'Overview', content: <p>Overview content</p> },
  { id: 'activity', label: 'Activity', content: <p>Recent activity</p> },
]} />
```

## Accordion

`Accordion` regroupe des sections indépendantes que l'on peut ouvrir ou fermer avec la souris ou le clavier. Chaque élément doit avoir un identifiant unique, un titre et un contenu ; `defaultOpen` définit son état initial. Les sections ouvertes et fermées conservent leur contenu monté. Un groupe vide ne rend rien.

```tsx
<Accordion label="Report filters" items={[
  { id: 'period', title: 'Period', content: <p>Choose a period</p>, defaultOpen: true },
  { id: 'status', title: 'Status', content: <p>Choose statuses</p> },
]} />
```
