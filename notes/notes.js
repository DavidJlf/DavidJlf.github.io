const postsContainer = document.querySelector("#posts");
const emptyState = document.querySelector("#empty-state");
const postCount = document.querySelector("#post-count");
const imageDialog = document.querySelector("#image-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogCaption = document.querySelector("#dialog-caption");
const closeDialog = document.querySelector("#close-dialog");
const language = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "zh";

const copy = {
  zh: {
    introKicker: "想法与片段",
    introTitle: "把还没有定型的东西先留下来。",
    introBody: "这里用于记录研究想法、临时判断、阅读笔记和图片片段。",
    emptyKicker: "还没有记录",
    emptyTitle: "第一条想法会出现在这里。",
    emptyBody: "把文字或图片发给我，并说“放到私人 post”，我就会按时间整理并上传。",
    close: "关闭",
    count: (value) => `${value} 条记录`,
    image: "查看图片",
    loadError: "暂时无法读取记录。",
  },
  en: {
    introKicker: "IDEAS & FRAGMENTS",
    introTitle: "A place for ideas before they are fully formed.",
    introBody: "Research ideas, provisional judgments, reading notes, and visual fragments.",
    emptyKicker: "NO NOTES YET",
    emptyTitle: "The first idea will appear here.",
    emptyBody: "Send me text or images and ask me to add them to the notes.",
    close: "Close",
    count: (value) => `${value} ${value === 1 ? "note" : "notes"}`,
    image: "View image",
    loadError: "The notes could not be loaded.",
  },
};

document.documentElement.lang = language === "en" ? "en" : "zh-CN";
document.querySelectorAll("[data-i18n]").forEach((element) => {
  element.textContent = copy[language][element.dataset.i18n];
});
document.querySelector(`#lang-${language}`).setAttribute("aria-current", "page");

const createText = (tag, className, value) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
};

const openImage = (image) => {
  dialogImage.src = image.src;
  dialogImage.alt = image.alt || "Post image";
  dialogCaption.textContent = image[language === "en" ? "captionEn" : "captionZh"] || image.caption || "";
  imageDialog.showModal();
};

function topicButton(tag, label = tag) {
  const button = createText("button", "post-tag", label);
  button.type = "button";
  button.dataset.topic = tag;
  button.setAttribute("aria-controls", "posts");
  return button;
}

const renderPost = (post, index) => {
  const article = document.createElement("article");
  article.className = "post";

  const meta = document.createElement("div");
  meta.className = "post-meta";
  meta.append(createText("span", "post-number", String(index + 1)));

  if (post.tags?.length) {
    const tags = document.createElement("div");
    tags.className = "post-tags";
    post.tags.forEach((tag) => tags.append(topicButton(tag)));
    meta.append(tags);
  }

  article.append(meta, createText("h3", "", language === "en" ? post.titleEn : (post.titleZh || post.title)));

  const body = document.createElement("div");
  body.className = "post-body";
  const paragraphs = language === "en" ? post.paragraphsEn : (post.paragraphsZh || post.paragraphs);
  (paragraphs || []).forEach((paragraph) => {
    body.append(paragraph.heading
      ? createText("h4", "", paragraph.heading)
      : createText("p", "", paragraph));
  });
  article.append(body);

  if (post.images?.length) {
    const gallery = document.createElement("div");
    gallery.className = "gallery";
    if (post.galleryLayout === "stacked") gallery.classList.add("gallery-stacked");
    post.images.forEach((image) => {
      if (image.sources?.length) {
        const group = document.createElement("figure");
        group.className = "evidence-group";
        const grid = document.createElement("div");
        grid.className = "evidence-grid";
        image.sources.forEach((source) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "evidence-item";
          const img = document.createElement("img");
          img.src = source.src;
          img.alt = source.alt || "";
          img.loading = "lazy";
          const label = createText("span", "evidence-label", source.label || "");
          button.append(img, label);
          button.addEventListener("click", () => openImage({ ...source, captionZh: image.captionZh, captionEn: image.captionEn }));
          grid.append(button);
        });
        const caption = createText("figcaption", "evidence-caption", image[language === "en" ? "captionEn" : "captionZh"] || "");
        group.append(grid, caption);
        gallery.append(group);
        return;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-button";
      const caption = image[language === "en" ? "captionEn" : "captionZh"] || image.caption || "";
      button.setAttribute("aria-label", caption ? `${copy[language].image}: ${caption}` : copy[language].image);
      const img = document.createElement("img");
      img.src = image.src;
      img.alt = image.alt || "";
      img.loading = "lazy";
      button.append(img);
      button.addEventListener("click", () => openImage(image));
      gallery.append(button);
    });
    article.append(gallery);
  }

  return article;
};

fetch("posts.json", { cache: "no-store" })
  .then((response) => {
    if (!response.ok) throw new Error("Unable to load posts");
    return response.json();
  })
  .then(({ posts = [] }) => {
    const sorted = [...posts].sort((a, b) => a.date.localeCompare(b.date));
    emptyState.hidden = sorted.length > 0;
    sorted.forEach((post, index) => postsContainer.append(renderPost(post, index)));
    if (!sorted.length) return;
    const bar = document.querySelector("#topics");
    bar.setAttribute("aria-label", language === "en" ? "Filter by topic" : "按主题筛选");
    const topicOrder = ["Autonomous Driving","Social Concepts","Language Models","Robustness","Adversarial Attack","Concept Learning","Concept Understanding","Evaluation","Transferability","AI Agents","Diffusion","Sampling","Adversarial Training","Unlearning","Concept-Based","Concept Erasure","Carrier","LoRA","SNNs","CARLA"];
    const available = new Set(sorted.flatMap(post => post.tags || []));
    const tags = [...topicOrder.filter(tag => available.has(tag)),
      ...[...available].filter(tag => !topicOrder.includes(tag))];
    const matches = (post, tag) => !tag || post.tags?.includes(tag);
    const buttons = new Map();
    for (const tag of ["", ...tags]) {
      const label = tag || (language === "en" ? "All" : "全部");
      const button = topicButton(tag, label + " · " + sorted.filter(p => matches(p, tag)).length);
      buttons.set(tag, button);
      bar.append(button);
    }
    function filter() {
      const requested = new URL(location.href).searchParams.get("tag");
      const tag = buttons.has(requested) ? requested : "";
      let count = 0;
      sorted.forEach((post, i) => {
        const visible = matches(post, tag);
        postsContainer.children[i].hidden = !visible;
        if (visible) count++;
      });
      postCount.textContent = copy[language].count(count);
      document.querySelectorAll("[data-topic]").forEach(button =>
        button.setAttribute("aria-pressed", String(button.dataset.topic === tag)));
      for (const lang of ["zh", "en"]) {
        const params = new URLSearchParams({ lang });
        if (tag) params.set("tag", tag);
        document.querySelector("#lang-" + lang).href = "?" + params;
      }
      return buttons.get(tag);
    }
    function select(event) {
      const button = event.target.closest("[data-topic]");
      if (!button) return;
      const url = new URL(location.href);
      const tag = button.dataset.topic;
      if (tag) url.searchParams.set("tag", tag);
      else url.searchParams.delete("tag");
      if (url.href !== location.href) history.pushState(null, "", url);
      filter().focus({ preventScroll: true });
      bar.scrollIntoView({ block: "start" });
    }
    bar.addEventListener("click", select);
    postsContainer.addEventListener("click", select);
    window.addEventListener("popstate", filter);
    filter();
  })
  .catch(() => {
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = copy[language].loadError;
  });

closeDialog.addEventListener("click", () => imageDialog.close());
imageDialog.addEventListener("click", (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
