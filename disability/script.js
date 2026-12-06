const preview = document.querySelector("#image-preview");
const expandedImage = preview.querySelector("img");
const expandedCaption = preview.querySelector("figcaption");
let openingLink;

document.querySelectorAll("[data-image]").forEach((link) => {
  const image = link.querySelector("img");
  const placeholder = link.querySelector(".pending");

  function showPlaceholder() {
    image.hidden = true;
    placeholder.hidden = false;
    link.removeAttribute("href");
    link.removeAttribute("aria-label");
  }

  image.addEventListener("error", showPlaceholder);
  if (image.complete && image.naturalWidth === 0) showPlaceholder();

  link.addEventListener("click", (event) => {
    if (image.hidden || !image.complete || !image.naturalWidth || !preview.showModal) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    openingLink = link;
    expandedImage.src = image.currentSrc || image.src;
    expandedImage.alt = image.alt;
    expandedCaption.textContent = link.closest("figure").querySelector("figcaption").textContent.trim();
    preview.showModal();
  });
});

preview.addEventListener("close", () => {
  expandedImage.removeAttribute("src");
  openingLink?.focus({ preventScroll: true });
});
