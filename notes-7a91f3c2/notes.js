const postsContainer = document.querySelector("#posts");
const emptyState = document.querySelector("#empty-state");
const postCount = document.querySelector("#post-count");
const imageDialog = document.querySelector("#image-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogCaption = document.querySelector("#dialog-caption");
const closeDialog = document.querySelector("#close-dialog");

const formatDate = (value) => new Intl.DateTimeFormat("zh-CN", {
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
  dialogCaption.textContent = image.caption || "";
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

  article.append(meta, createText("h3", "", post.titleZh || post.title));
  if (post.titleEn) article.append(createText("p", "post-title-en", post.titleEn));

  const body = document.createElement("div");
  body.className = "post-body";
  const paragraphsZh = post.paragraphsZh || post.paragraphs || [];
  const paragraphsEn = post.paragraphsEn || [];
  if (paragraphsZh.length) {
    body.append(createText("h4", "language-label", "中文"));
    paragraphsZh.forEach((paragraph) => body.append(createText("p", "", paragraph)));
  }
  if (paragraphsEn.length) {
    body.append(createText("h4", "language-label", "English"));
    paragraphsEn.forEach((paragraph) => body.append(createText("p", "", paragraph)));
  }
  article.append(body);

  if (post.images?.length) {
    const gallery = document.createElement("div");
    gallery.className = "gallery";
    post.images.forEach((image) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-button";
      button.setAttribute("aria-label", image.caption ? `查看图片：${image.caption}` : "查看图片");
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
    postCount.textContent = sorted.length ? `${sorted.length} 条记录` : "";
    emptyState.hidden = sorted.length > 0;
    sorted.forEach((post) => postsContainer.append(renderPost(post)));
  })
  .catch(() => {
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "暂时无法读取记录。";
  });

closeDialog.addEventListener("click", () => imageDialog.close());
imageDialog.addEventListener("click", (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
