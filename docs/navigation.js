const pages = [...document.querySelectorAll("[data-view]")];
const navigation = [...document.querySelectorAll(".primary-nav a")];

function showPage(moveFocus = false) {
  const requestedId = location.hash === "#budget" ? "quotes" : location.hash.slice(1);
  const target = document.getElementById(requestedId);
  const selected = target?.closest("[data-view]") ?? pages[0];
  for (const page of pages) page.hidden = page !== selected;
  for (const link of navigation) {
    if (link.hash === `#${selected.id}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.title = `${selected.querySelector("h1").textContent.replace(/\s+/g, " ").trim()} | Diamond Sports`;
  if (target && target !== selected && selected.contains(target)) {
    if (moveFocus) target.focus({ preventScroll: true });
    target.scrollIntoView();
  } else if (moveFocus) {
    selected.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

window.addEventListener("hashchange", () => {
  if (location.hash !== "#main") showPage(true);
});
showPage();
