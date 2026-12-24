import './index.css';
import {
  PageSection,
  getBreadcrumbs,
  getChildPages,
  getComponentUrl,
  getPageFilename,
  getPageLabel,
  pageNames,
} from './pages';
import { highlightCode } from './views/code-viewer';

type DemoOptions = { height?: number; enabled?: boolean };
type DemoFactory = (options?: DemoOptions) => HTMLElement;

const pageTemplates = import.meta.glob<string>('./views/pages/*.html', {
  query: '?raw',
  import: 'default',
});
const demoModules = import.meta.glob<{ default: DemoFactory }>(
  './examples/*-example.js',
);
const codeExamples = import.meta.glob<string>('./examples/*.{js,json}', {
  query: '?raw',
  import: 'default',
});
const pageByHash = new Map(
  pageNames.map((page) => {
    return ['#' + getComponentUrl(page), page] as const;
  }),
);

const sidebar = document.querySelector<HTMLElement>('.sidebar')!;
const article = document.querySelector<HTMLElement>('.view-main')!;
const breadcrumbs = document.querySelector<HTMLElement>('.breadcrumbs')!;
const menuButton = document.querySelector<HTMLButtonElement>('.menu-button')!;
const backdrop = document.querySelector<HTMLButtonElement>('.backdrop')!;

/** Creates a navigation link using the page's public hash URL. */
function createPageLink(page: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = '#' + getComponentUrl(page);
  link.textContent = getPageLabel(page);
  return link;
}

/** Builds one collapsible section in the documentation menu. */
function createMenuSection(section: string): HTMLDetailsElement {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const list = document.createElement('ul');
  summary.append(createPageLink(section));
  for (const page of getChildPages(section)) {
    const item = document.createElement('li');
    item.append(createPageLink(page));
    list.append(item);
  }
  details.append(summary, list);
  return details;
}

/** Toggles the mobile navigation and synchronizes its accessibility state. */
function showMenu(open: boolean): void {
  sidebar.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  backdrop.hidden = !open;
}

/** Dismisses the mobile menu with Escape and returns focus to its button. */
function dismissMenu(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || backdrop.hidden) {
    return;
  }
  showMenu(false);
  menuButton.focus();
}

/**
 * Expands the section opened through its link and dismisses the menu after a
 * page selection.
 */
function followMenuLink(event: MouseEvent): void {
  if (!(event.target instanceof HTMLAnchorElement)) {
    return;
  }
  const section = event.target.closest('details');
  if (section) {
    section.open = true;
  }
  if (event.target.closest('li')) {
    showMenu(false);
  }
}

/** Reads the optional height and enabled settings declared alongside a demo. */
function getDemoOptions(host: HTMLElement): DemoOptions {
  const { height, enabled } = host.dataset;
  return {
    height: Number(height) || undefined,
    enabled: enabled === undefined ? undefined : enabled === 'true',
  };
}

/** Loads and mounts the example if its host is still on the current page. */
async function loadDemo(host: HTMLElement): Promise<void> {
  const loadModule = demoModules[`./examples/${host.dataset.demo}.js`];
  if (!loadModule) {
    return;
  }

  try {
    const { default: createDemo } = await loadModule();
    if (host.isConnected) {
      host.replaceChildren(createDemo(getDemoOptions(host)));
    }
  } catch (error) {
    host.textContent = 'The live example could not be loaded.';
    console.error(error);
  }
}

/** Reads bundled example source or a static file referenced by a documentation page. */
async function readCode(path: string): Promise<string> {
  const loadSource = codeExamples[`./examples/${path}`];
  if (loadSource) {
    return loadSource();
  }

  const response = await fetch(new URL(path, document.baseURI));
  if (!response.ok) {
    throw new Error(`Code example returned ${response.status}`);
  }
  return response.text();
}

/** Highlights source from an embedded snippet or a linked example. */
async function loadCode(host: HTMLElement): Promise<void> {
  try {
    const path = host.dataset.code;
    const source = path ? await readCode(path) : (host.textContent ?? '');
    highlightCode(host, source);
  } catch (error) {
    host.textContent = 'The source code could not be loaded.';
    console.error(error);
  }
}

/** Updates the path above the article and marks the current page. */
function showBreadcrumbs(page: string): void {
  breadcrumbs.replaceChildren();
  if (page === PageSection.Home) {
    return;
  }

  const ancestors = getBreadcrumbs(page).slice(0, -1);
  const current = document.createElement('span');
  current.textContent = getPageLabel(page);
  current.setAttribute('aria-current', 'page');
  breadcrumbs.append(...ancestors.map(createPageLink), current);
}

/** Marks the active sidebar link and closes the mobile menu on a detail page. */
function showActiveLink(page: string): void {
  const activeHash = '#' + getComponentUrl(page);
  for (const link of sidebar.querySelectorAll<HTMLAnchorElement>('a')) {
    if (link.hash === activeHash) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  if (getBreadcrumbs(page).length > 2) {
    showMenu(false);
  }
}

/** Starts loading the new article's live demos and highlighted examples. */
function loadArticleContent(): void {
  for (const demo of article.querySelectorAll<HTMLElement>('[data-demo]')) {
    void loadDemo(demo);
  }
  for (const code of article.querySelectorAll<HTMLElement>('pre code')) {
    void loadCode(code);
  }
}

let navigation = 0;

/** Loads the selected page and updates the article, navigation, and title. */
async function showPage(): Promise<void> {
  const requested = ++navigation;
  const page = pageByHash.get(window.location.hash) ?? PageSection.Home;
  const markup =
    await pageTemplates[`./views/pages/${getPageFilename(page)}`]();
  // A fast second navigation can finish loading before the previous page.
  if (requested !== navigation) {
    return;
  }

  article.dataset.page = page;
  article.innerHTML = markup;
  showBreadcrumbs(page);
  showActiveLink(page);
  document.title =
    page === PageSection.Home
      ? 'Pixi Web Components'
      : `${page} · Pixi Web Components`;
  window.scrollTo(0, 0);
  loadArticleContent();
}

sidebar.append(...getChildPages(PageSection.Home).map(createMenuSection));
menuButton.addEventListener('click', () => {
  return showMenu(backdrop.hidden === true);
});
backdrop.addEventListener('click', () => {
  return showMenu(false);
});
document.addEventListener('keydown', dismissMenu);
sidebar.addEventListener('click', followMenuLink);
window.addEventListener('hashchange', () => {
  return void showPage();
});
void showPage();
