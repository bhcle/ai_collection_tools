import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const catalog = JSON.parse(await readFile(`${root}/data/tools.json`, "utf8"));

const allowedCategories = new Set([
  "Video & Animation",
  "Image & Design",
  "Audio & Speech",
  "Development & No-Code",
  "Business & Marketing",
  "Productivity & Writing",
  "Travel & Lifestyle",
  "Chatbots & Companions"
]);

const errors = [];
const seenNames = new Set();
const seenUrls = new Set();

function addError(message) {
  errors.push(message);
}

function isIsoDate(value) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
  );
}

function validateHttpsUrl(value, label, pathPrefix) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") {
      addError(`${label} must use HTTPS: ${value}`);
    }
    if (pathPrefix && !url.pathname.startsWith(pathPrefix)) {
      addError(`${label} must start with ${pathPrefix}: ${value}`);
    }
    return url;
  } catch {
    addError(`${label} is not a valid URL: ${value}`);
    return null;
  }
}

if (!Array.isArray(catalog.tools) || catalog.tools.length === 0) {
  addError("tools must be a non-empty array");
}

for (const [index, tool] of (catalog.tools || []).entries()) {
  const label = `tools[${index}]`;
  const requiredStrings = [
    "name",
    "url",
    "description",
    "category",
    "added_on"
  ];

  for (const field of requiredStrings) {
    if (typeof tool[field] !== "string" || tool[field].trim() === "") {
      addError(`${label}.${field} must be a non-empty string`);
    }
  }

  if (tool.rank !== index + 1) {
    addError(`${label}.rank must be ${index + 1}`);
  }

  if (tool.description?.length > 300) {
    addError(`${label}.description exceeds 300 characters`);
  }

  if (!allowedCategories.has(tool.category)) {
    addError(`${label}.category is not recognized: ${tool.category}`);
  }

  if (!isIsoDate(tool.added_on)) {
    addError(`${label}.added_on must be a valid ISO date`);
  }

  if (tool.free_tier !== true && tool.free_tier !== null) {
    addError(`${label}.free_tier must be true or null`);
  }

  const productUrl = validateHttpsUrl(tool.url, `${label}.url`);
  if (productUrl) {
    for (const key of productUrl.searchParams.keys()) {
      if (key.toLowerCase().startsWith("utm_")) {
        addError(`${label}.url contains a tracking parameter: ${key}`);
      }
    }
  }

  const normalizedName = tool.name?.toLowerCase();
  if (seenNames.has(normalizedName)) {
    addError(`${label}.name is duplicated: ${tool.name}`);
  }
  seenNames.add(normalizedName);

  if (seenUrls.has(tool.url)) {
    addError(`${label}.url is duplicated: ${tool.url}`);
  }
  seenUrls.add(tool.url);

  const previous = catalog.tools[index - 1];
  if (previous && tool.added_on > previous.added_on) {
    addError(`${label}.added_on breaks newest-first catalog ordering`);
  }
}

if (errors.length > 0) {
  console.error(`Catalog validation failed with ${errors.length} error(s):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Validated ${catalog.tools.length} tools across ${allowedCategories.size} categories.`);
