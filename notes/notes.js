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
    privacy: "仅通过专用网址访问",
    introKicker: "想法与片段",
    introTitle: "把还没有定型的东西先留下来。",
    introBody: "这里用于记录研究想法、临时判断、阅读笔记和图片片段。内容不会出现在公开主页、导航或站点地图中。",
    emptyKicker: "还没有记录",
    emptyTitle: "第一条想法会出现在这里。",
    emptyBody: "把文字或图片发给我，并说“放到私人 post”，我就会按时间整理并上传。",
    close: "关闭",
    count: (value) => `${value} 条记录`,
    image: "查看图片",
    loadError: "暂时无法读取记录。",
  },
  en: {
    privacy: "Available only through the dedicated URL",
    introKicker: "IDEAS & FRAGMENTS",
    introTitle: "A place for ideas before they are fully formed.",
    introBody: "Research ideas, provisional judgments, reading notes, and visual fragments. This page is not linked from the public homepage, navigation, or sitemap.",
    emptyKicker: "NO NOTES YET",
    emptyTitle: "The first idea will appear here.",
    emptyBody: "Send me text or images and ask me to add them to the private posts.",
    close: "Close",
    count: (value) => `${value} notes`,
    image: "View image",
    loadError: "The notes could not be loaded.",
  },
};

document.documentElement.lang = language === "en" ? "en" : "zh-CN";
document.querySelectorAll("[data-i18n]").forEach((element) => {
  element.textContent = copy[language][element.dataset.i18n];
});
document.querySelector(`#lang-${language}`).setAttribute("aria-current", "page");

const formatDate = (value) => new Intl.DateTimeFormat(language === "en" ? "en-US" : "zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
}).format(new Date(`${value}T12:00:00`));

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

const renderPost = (post) => {
  const article = document.createElement("article");
  article.className = "post";

  const meta = document.createElement("div");
  meta.className = "post-meta";
  meta.append(createText("time", "", formatDate(post.date)));

  if (post.tags?.length) {
    const tags = document.createElement("div");
    tags.className = "post-tags";
    post.tags.forEach((tag) => tags.append(createText("span", "post-tag", tag)));
    meta.append(tags);
  }

  article.append(meta, createText("h3", "", language === "en" ? post.titleEn : (post.titleZh || post.title)));

  const body = document.createElement("div");
  body.className = "post-body";
  const paragraphs = language === "en" ? post.paragraphsEn : (post.paragraphsZh || post.paragraphs);
  (paragraphs || []).forEach((paragraph) => body.append(createText("p", "", paragraph)));
  article.append(body);

  if (post.images?.length) {
    const gallery = document.createElement("div");
    gallery.className = "gallery";
    post.images.forEach((image) => {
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
    const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
    postCount.textContent = sorted.length ? copy[language].count(sorted.length) : "";
    emptyState.hidden = sorted.length > 0;
    sorted.forEach((post) => postsContainer.append(renderPost(post)));
  })
  .catch(() => {
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = copy[language].loadError;
  });

closeDialog.addEventListener("click", () => imageDialog.close());
imageDialog.addEventListener("click", (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
