const form = document.querySelector("#upload-form");
const input = document.querySelector("#photo");
const dropzone = document.querySelector("#dropzone");
const instructions = document.querySelector("#drop-instructions");
const preview = document.querySelector("#preview");
const error = document.querySelector("#file-error");
const button = document.querySelector("#submit");
const result = document.querySelector("#result");

const formats = new Set(["image/jpeg", "image/png", "image/webp"]);
const maximumSize = 8 * 1024 * 1024;
let selected;
let previewUrl;
let processing = false;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function select(file) {
  selected = undefined;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
  preview.hidden = true;
  preview.removeAttribute("src");
  instructions.hidden = false;
  error.hidden = true;
  button.disabled = true;
  result.replaceChildren(element("p", "Select a field photo to begin.", "muted"));

  if (!file) return;
  if (!formats.has(file.type) || file.size === 0 || file.size > maximumSize) {
    error.textContent = "Choose a JPEG, PNG, or WebP photo up to 8 MB.";
    error.hidden = false;
    input.value = "";
    return;
  }

  selected = file;
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.hidden = false;
  instructions.hidden = true;
  button.disabled = false;
  result.replaceChildren(element("p", "Photo ready. Select Identify species to review it.", "muted"));
}

input.addEventListener("change", () => select(input.files[0]));
dropzone.addEventListener("dragover", event => {
  event.preventDefault();
  if (!processing) dropzone.classList.add("is-over");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-over"));
dropzone.addEventListener("drop", event => {
  event.preventDefault();
  dropzone.classList.remove("is-over");
  if (processing) return;
  input.value = "";
  select(event.dataTransfer.files[0]);
});

function showIdentification(data) {
  if (data.status !== "match") {
    const messages = {
      other_bird: ["No raptor found", "The main subject appears to be another type of bird."],
      no_bird: ["No bird detected", "Try a photo where the bird is clearly visible."],
      uncertain: ["Identification uncertain", "Try a sharper photo that shows the bird’s head, wings, or plumage."],
    };
    const [heading, description] = messages[data.status] ?? messages.uncertain;
    result.replaceChildren(element("h3", heading), element("p", description));
    return;
  }

  result.replaceChildren(
    element("h3", data.species),
    element("p", data.scientificName, "scientific"),
    element("p", data.confidence + "% estimated confidence", "confidence"),
  );
  if (data.fieldMarks.length) {
    const list = element("ul", "", "field-marks");
    list.append(...data.fieldMarks.map(mark => element("li", mark)));
    result.append(element("h4", "Field marks to check"), list);
  }
  result.append(element("p", "Compare the suggestion with the bird’s markings and local range.", "muted"));
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!selected || processing) return;

  processing = true;
  input.disabled = true;
  button.disabled = true;
  button.textContent = "Identifying…";
  result.replaceChildren(element("p", "Reviewing the photo…"));

  try {
    const response = await fetch("/api/identify", {
      method: "POST",
      headers: { "Content-Type": selected.type },
      body: selected,
      signal: AbortSignal.timeout(50_000),
    });
    const data = await response.json();
    if (response.ok) showIdentification(data);
    else result.replaceChildren(element("p", data.error || "Could not identify this photo.", "warning"));
  } catch {
    result.replaceChildren(element("p", "The photo could not be reviewed. Try again.", "warning"));
  } finally {
    processing = false;
    input.disabled = false;
    button.disabled = false;
    button.textContent = "Identify species";
  }
});
