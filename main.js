(() => {
  const KEY = "cc-theme";

  const { DEFAULT, GROUPS } = ccThemes;

  const picker = document.querySelector(".picker");
  if (!picker) return;

  const button = picker.querySelector(".picker__btn");
  const panel = picker.querySelector(".picker__panel");
  const list = picker.querySelector(".picker__list");

  const store = {
    get() {
      try { return localStorage.getItem(KEY); } catch { return null; }
    },
    set(v) {
      try { localStorage.setItem(KEY, v); } catch { /* private mode, blocked storage */ }
    },
  };

  let current = store.get() || DEFAULT;

  // The plate's own URL, so a swatch works from any directory depth.
  const plateUrl = ccThemes.plateUrl(getComputedStyle(document.querySelector(".sky")).backgroundImage);

  const apply = (id) => {
    current = id;
    document.documentElement.dataset.theme = id;
    store.set(id);
    dispatchEvent(new CustomEvent("cc:theme", { detail: id }));
    list.querySelectorAll(".picker__opt").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.themeId === id));
    });
  };

  GROUPS.forEach((group) => {
    const head = document.createElement("li");
    head.className = "picker__group";
    head.textContent = group.label;
    list.append(head);

    group.themes.forEach((theme) => {
      const item = document.createElement("li");
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "picker__opt";
      opt.dataset.themeId = theme.id;
      opt.setAttribute("aria-pressed", String(theme.id === current));
      opt.innerHTML =
        `<span class="picker__swatch"></span>` +
        `<span><span class="picker__name"></span><span class="picker__note"></span></span>`;
      opt.querySelector(".picker__name").textContent = theme.name;
      opt.querySelector(".picker__note").textContent = theme.note;
      opt.querySelector(".picker__swatch").style.backgroundImage = ccThemes.swatch(theme, plateUrl);
      opt.addEventListener("click", () => apply(theme.id));
      item.append(opt);
      list.append(item);
    });
  });

  const open = (yes) => {
    panel.hidden = !yes;
    button.setAttribute("aria-expanded", String(yes));
  };

  button.addEventListener("click", () => open(panel.hidden));

  document.addEventListener("click", (e) => {
    if (!panel.hidden && !picker.contains(e.target)) open(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      open(false);
      button.focus();
    }
  });

  apply(current);
  picker.dataset.ready = "";
})();
