// For the mockups of the sheet and Spend XP. On phones the sheet shows one part at a time, behind tabs.
// Parts carry data-in. From 768 wide there are no tabs, and every part shows.
const phone = matchMedia("(width < 48rem)");
const openers = new Map();
// Opens the part that holds an element, so that it can be seen and focused.
function openPart(element) { const part = element.closest("[data-in]"); if (part) openers.get(part.closest("main"))?.(part.dataset.in); }
for (const bar of document.querySelectorAll(".sheet-tabs")) {
  const main = bar.closest("main"), tabs = [...bar.children], parts = [...main.querySelectorAll("[data-in]")];
  const inside = (name) => parts.filter((part) => part.dataset.in === name);
  parts.forEach((part, i) => { part.id ||= `${main.dataset.state}-part-${i}`; });
  for (const tab of tabs) tab.id ||= `${main.dataset.state}-tab-${tab.dataset.tab}`;
  // The parts are panels of the tabs on phones only. On wider screens they are plain sections.
  const setRoles = () => { for (const part of parts) {
    if (part.matches("p")) continue;
    if (phone.matches) { part.setAttribute("role", "tabpanel"); part.setAttribute("aria-labelledby", `${main.dataset.state}-tab-${part.dataset.in}`); }
    else { part.removeAttribute("role"); part.removeAttribute("aria-labelledby"); }
  } };
  phone.addEventListener("change", setRoles);
  setRoles();
  for (const tab of tabs) tab.setAttribute("aria-controls", inside(tab.dataset.tab).map((part) => part.id).join(" "));

  function open(name) {
    const chosen = tabs.find((tab) => tab.dataset.tab === name) ?? tabs[0];
    for (const tab of tabs) { tab.setAttribute("aria-selected", tab === chosen); tab.tabIndex = tab === chosen ? 0 : -1; }
    if (chosen.dataset.tab === name) sessionStorage.setItem("sheet-part", name); // Play and Spend XP open at the same part.
    for (const part of parts) part.classList.toggle("is-away", part.dataset.in !== chosen.dataset.tab);
    return chosen;
  }
  function pick(name) {
    open(name);
    const top = bar.getBoundingClientRect().top + scrollY, stuck = getComputedStyle(bar).position === "sticky";
    if (stuck) { bar.style.position = "static"; const start = bar.getBoundingClientRect().top + scrollY; bar.style.position = ""; if (scrollY > start) scrollTo(0, start); }
    else if (scrollY > top) scrollTo(0, top);
  }
  bar.addEventListener("click", (event) => { const tab = event.target.closest("[data-tab]"); if (tab) pick(tab.dataset.tab); });
  bar.addEventListener("keydown", (event) => {
    const now = tabs.indexOf(event.target);
    const next = { ArrowRight: tabs[(now + 1) % tabs.length], ArrowLeft: tabs.at(now - 1), Home: tabs[0], End: tabs.at(-1) }[event.key];
    if (!next) return;
    event.preventDefault();
    pick(next.dataset.tab);
    next.focus();
  });
  // A link to something in another part opens that part first.
  main.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (target) openPart(target);
  });
  openers.set(main, open);
  open(sessionStorage.getItem("sheet-part"));
}
const linked = document.getElementById(location.hash.slice(1));
if (linked) openPart(linked);
