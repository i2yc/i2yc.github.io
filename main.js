(function () {
  "use strict";

  const TEXT = {
    zh: {
      lang: "zh-CN",
      eyebrow: "我的应用",
      intro: "游戏、练习和日常小乐趣，都在这里。",
      heading: "全部应用",
      count: n => n + " 个应用",
      toggle: "English",
      toggleLabel: "Switch to English",
      installTitle: "添加到 iPhone 主屏幕",
      installHelp: "在 Safari 中打开此页面，点按分享按钮，然后选择“添加到主屏幕”。"
    },
    en: {
      lang: "en",
      eyebrow: "APP COLLECTION",
      intro: "Apps for playing, learning, and having fun.",
      heading: "All apps",
      count: n => n + (n === 1 ? " app" : " apps"),
      toggle: "中文",
      toggleLabel: "切换到中文",
      installTitle: "Add to your iPhone Home Screen",
      installHelp: "Open this page in Safari, tap the Share button, then choose “Add to Home Screen”."
    }
  };

  const ICONS = {
    sudoku: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><path d="M9 9h6v6H9z" fill="currentColor"/>',
    cards: '<rect x="8" y="4" width="13" height="17" rx="2.5"/><path d="M8 18.5 5.1 19a2 2 0 0 1-2.3-1.7l-1.6-11A2 2 0 0 1 2.9 4L8 3.2"/><path d="m14.5 8.5 3 4-3 4-3-4 3-4Z"/>',
    face: '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/><path d="M9 10h.01M15 10h.01" stroke-width="2.5"/><path d="M8.5 14.5c2 2.3 5 2.3 7 0"/>',
    memory: '<path d="M12 5a3 3 0 0 0-5.7-1A3.5 3.5 0 0 0 3 9a3.5 3.5 0 0 0 .5 6A3.5 3.5 0 0 0 8 20a3 3 0 0 0 4-1V5Zm0 0a3 3 0 0 1 5.7-1A3.5 3.5 0 0 1 21 9a3.5 3.5 0 0 1-.5 6A3.5 3.5 0 0 1 16 20a3 3 0 0 1-4-1"/><path d="M7 8c0 2 2 2 2 4m8-4c0 2-2 2-2 4M7 16c2 0 2-1 2-1m8 1c-2 0-2-1-2-1"/>',
    music: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8"/>'
  };

  const STORE = "judyBuildsApps.language";
  const $ = id => document.getElementById(id);

  function initialLanguage() {
    const query = new URLSearchParams(location.search).get("lang");
    if (query === "zh" || query === "en") return query;
    try {
      const saved = localStorage.getItem(STORE);
      if (saved === "zh" || saved === "en") return saved;
    } catch (_) {}
    const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
    return /^zh(?:-|$)/i.test(preferred) ? "zh" : "en";
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  let lang = initialLanguage();

  function render() {
    const t = TEXT[lang];
    const other = lang === "zh" ? "en" : "zh";
    document.documentElement.lang = t.lang;
    document.title = "Judy Builds Apps";
    $("eyebrow").textContent = t.eyebrow;
    $("intro").textContent = t.intro;
    $("appsHeading").textContent = t.heading;
    $("appCount").textContent = t.count(APPS.length);
    $("langLabel").textContent = t.toggle;
    $("langToggle").setAttribute("aria-label", t.toggleLabel);
    $("langToggle").setAttribute("lang", TEXT[other].lang);
    $("installTitle").textContent = t.installTitle;
    $("installHelp").textContent = t.installHelp;

    const list = $("appList");
    list.replaceChildren();
    APPS.forEach(app => {
      const item = element("li");
      const link = element("a", "app-card");
      link.href = app.url;
      link.style.setProperty("--accent", app.color || "#4656c9");

      const icon = element("span", "app-icon");
      icon.setAttribute("aria-hidden", "true");
      if (Object.prototype.hasOwnProperty.call(ICONS, app.icon)) {
        icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[app.icon] + '</svg>';
      } else {
        icon.textContent = app.icon || "🧩";
      }

      const content = element("span", "app-content");
      const names = element("span", "app-names");
      const currentName = app.name[lang] || app.name.en || app.name.zh;
      const otherName = app.name[other];
      names.appendChild(element("span", "app-name", currentName));
      if (otherName && otherName !== currentName) {
        const secondary = element("span", "app-secondary", otherName);
        secondary.lang = TEXT[other].lang;
        names.appendChild(secondary);
      }
      content.appendChild(names);
      content.appendChild(element("span", "app-description", app.description[lang] || app.description.en || app.description.zh));

      const arrow = element("span", "arrow");
      arrow.setAttribute("aria-hidden", "true");
      arrow.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';

      link.append(icon, content, arrow);
      item.appendChild(link);
      list.appendChild(item);
    });
  }

  $("langToggle").addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    try { localStorage.setItem(STORE, lang); } catch (_) {}
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    }
    render();
  });

  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
    $("install").hidden = true;
  }

  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      lang = initialLanguage();
      render();
    }
  });

  render();
})();
