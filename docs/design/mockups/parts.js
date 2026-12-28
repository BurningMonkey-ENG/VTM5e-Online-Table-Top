// For the mockups of long pages. On phones they show one part at a time, behind tabs.
// Parts carry data-in. From 768 wide there are no tabs, and every part shows.
const phone = matchMedia("(width < 48rem)");
const openers = new Map();
// Opens the part that holds an element, so that it can be seen and focused.
function openPart(element) {
  const part = element.closest("[data-in]");
  for (const [scope, open] of openers) if (part && scope.contains(part)) open(part.dataset.in);
}
[...document.querySelectorAll(".part-tabs")].forEach((bar, at) => {
  // One sheet on the dashboard, one state of a mockup, or the page.
  const scope = bar.closest(".pane, .screen, main"), remember = "remember" in bar.dataset;
  const tabs = [...bar.children], parts = [...scope.querySelectorAll("[data-in]")];
  const notices = [...scope.querySelectorAll("[data-about]")]; // Say above the tabs what stands in a part that is not open.
  const inside = (name) => parts.filter((part) => part.dataset.in === name);
  parts.forEach((part, i) => { part.id ||= `parts-${at}-${i}`; });
  for (const tab of tabs) {
    tab.id = `parts-${at}-tab-${tab.dataset.tab}`;
    tab.setAttribute("aria-controls", inside(tab.dataset.tab).map((part) => part.id).join(" "));
  }
  // The parts are panels of the tabs on phones only. On wider screens they are plain sections.
  const setRoles = () => { for (const part of parts) {
    if (part.matches("p")) continue;
    if (phone.matches) { part.setAttribute("role", "tabpanel"); part.setAttribute("aria-labelledby", `parts-${at}-tab-${part.dataset.in}`); }
    else { part.removeAttribute("role"); part.removeAttribute("aria-labelledby"); }
  } };
  phone.addEventListener("change", setRoles);
  setRoles();

  function show(name) {
    const chosen = tabs.find((tab) => tab.dataset.tab === name) ?? tabs[0];
    for (const tab of tabs) { tab.setAttribute("aria-selected", tab === chosen); tab.tabIndex = tab === chosen ? 0 : -1; }
    for (const part of parts) part.classList.toggle("is-away", part.dataset.in !== chosen.dataset.tab);
    for (const notice of notices) notice.hidden = notice.dataset.about === chosen.dataset.tab;
  }
  // Every sheet opens at the part that was open last: in Play, in Spend XP and on the dashboard.
  function open(name) {
    if (!remember) return show(name);
    sessionStorage.setItem("sheet-part", name);
    dispatchEvent(new Event("sheet-part"));
  }
  if (remember) addEventListener("sheet-part", () => show(sessionStorage.getItem("sheet-part")));
  function pick(name) {
    open(name);
    bar.style.position = "static"; // Where the bar stands when it does not stick.
    const start = bar.getBoundingClientRect().top + scrollY;
    bar.style.position = "";
    if (scrollY > start) scrollTo(0, start);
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
  openers.set(scope, open);
  show(remember ? sessionStorage.getItem("sheet-part") : bar.dataset.start);
});
// A link to something in another part opens that part first, also from another page.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]'), target = link && document.getElementById(link.hash.slice(1));
  if (target) openPart(target);
});
function openLinked() { const linked = document.getElementById(location.hash.slice(1)); if (linked) openPart(linked); }
addEventListener("hashchange", openLinked);
openLinked();
