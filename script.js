const classes = [
  "Wylder",
  "Guardian",
  "Duchess",
  "Recluse",
  "Ironeye",
  "Raider",
  "Executor",
  "Revenant",
  "Undertaker",
  "Scholar",
];

const buildOptions = {
  Wylder: ["HP", "Physical", "Magic and Incan", "Skill"],
  Guardian: ["HP", "Guard Counter", "Skill", "Magic + Incan"],
  Duchess: ["Magic", "Skill", "Physical 3+ Weapon"],
  Recluse: ["Magic"],
  Ironeye: ["Physical Bow", "Skill", "HP"],
  Raider: ["Low", "Fist", "Physical", "Skill"],
  Executor: ["Effect", "Low", "Deflect", "Skill"],
  Revenant: [
    "Giants' Flame",
    "Dragon Com",
    "Dragon Cult",
    "Frenzied",
    "Claw",
    "Vigor",
    "Black Flame",
  ],
  Undertaker: ["Physical 3+", "Skill", "Incan"],
  Scholar: ["Pot", "Item Confer"],
};

const colors = [
  "#5f42d6",
  "#d94675",
  "#188f8d",
  "#de8d24",
  "#3f6fe5",
  "#87912d",
  "#b23cb9",
  "#c94a34",
  "#24985a",
  "#6f5ce6",
];

const wheel = document.querySelector("#wheel");
const spinButton = document.querySelector("#spinButton");
const navItems = document.querySelectorAll(".nav-item");
const modeLabel = document.querySelector("#modeLabel");
const title = document.querySelector("#title");
const latestResult = document.querySelector("#latestResult");
const panelTitle = document.querySelector("#panelTitle");
const panelCopy = document.querySelector("#panelCopy");
const selectedText = document.querySelector("#selectedText");
const optionList = document.querySelector("#optionList");
const listLabel = document.querySelector("#listLabel");
const buildFlow = document.querySelector("#buildFlow");
const buildClassText = document.querySelector("#buildClassText");
const buildResultText = document.querySelector("#buildResultText");
const classStep = document.querySelector("#classStep");
const buildStep = document.querySelector("#buildStep");

let mode = "class";
let phase = "class";
let selectedClass = "";
let currentItems = classes;
let currentRotation = 0;
let isSpinning = false;

function renderWheel(items, highlighted = "") {
  const slice = 360 / items.length;
  const gradientStops = items
    .map((_, index) => {
      const start = index * slice;
      const end = (index + 1) * slice;
      return `${colors[index % colors.length]} ${start}deg ${end}deg`;
    })
    .join(", ");

  wheel.style.background = `conic-gradient(from -90deg, ${gradientStops})`;
  wheel.innerHTML = "";

  items.forEach((item, index) => {
    const label = document.createElement("span");
    label.className = "slice-label";
    label.textContent = item;
    label.style.transform = `rotate(${index * slice + slice / 2}deg) translateY(-50%)`;
    label.style.opacity = highlighted && highlighted !== item ? "0.52" : "1";
    wheel.appendChild(label);
  });
}

function renderList(items, highlighted = "") {
  optionList.innerHTML = "";

  items.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = `option-chip${item === highlighted ? " highlight" : ""}`;
    chip.textContent = item;
    optionList.appendChild(chip);
  });
}

function updateMode(nextMode) {
  mode = nextMode;
  phase = "class";
  selectedClass = "";
  currentItems = classes;
  currentRotation = 0;
  wheel.style.transition = "none";
  wheel.style.transform = "rotate(0deg)";
  requestAnimationFrame(() => {
    wheel.style.transition = "";
  });

  navItems.forEach((item) => {
    const active = item.dataset.mode === mode;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });

  if (mode === "class") {
    modeLabel.textContent = "Class Randomizer";
    title.textContent = "Spin for a class";
    panelTitle.textContent = "Classes";
    panelCopy.textContent = "Spin the wheel to pick one random class.";
    spinButton.textContent = "Spin";
    latestResult.textContent = "Ready";
    selectedText.textContent = "None";
    listLabel.textContent = "Available Classes";
    buildFlow.classList.add("hidden");
  } else {
    modeLabel.textContent = "Build Randomizer";
    title.textContent = "Spin for a class first";
    panelTitle.textContent = "Builds";
    panelCopy.textContent =
      "First spin a class. Then spin again to pick a build from that class.";
    spinButton.textContent = "Spin Class";
    latestResult.textContent = "Choose class";
    selectedText.textContent = "None";
    listLabel.textContent = "Class Pool";
    buildFlow.classList.remove("hidden");
    buildClassText.textContent = "Spin first";
    buildResultText.textContent = "Waiting";
    classStep.classList.add("active");
    buildStep.classList.remove("active");
  }

  renderWheel(currentItems);
  renderList(currentItems);
}

function randomIndex(items) {
  return Math.floor(Math.random() * items.length);
}

function spinTo(index, items) {
  const slice = 360 / items.length;
  const centerAngle = index * slice + slice / 2;
  const pointerAngle = 270;
  const fullSpins = 5 + Math.floor(Math.random() * 3);
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const targetMod = ((pointerAngle - centerAngle) % 360 + 360) % 360;
  const correction = (targetMod - currentMod + 360) % 360;

  currentRotation += fullSpins * 360 + correction;
  wheel.style.transform = `rotate(${currentRotation}deg)`;
}

function finishClassMode(result) {
  latestResult.textContent = result;
  selectedText.textContent = result;
  title.textContent = result;
  renderList(classes, result);
  renderWheel(classes, result);
}

function finishBuildClass(result) {
  selectedClass = result;
  currentItems = buildOptions[result];
  phase = "build";

  latestResult.textContent = result;
  selectedText.textContent = result;
  title.textContent = `${result} build`;
  spinButton.textContent = "Spin Build";
  listLabel.textContent = `${result} Builds`;
  buildClassText.textContent = result;
  buildResultText.textContent = "Waiting";
  classStep.classList.remove("active");
  buildStep.classList.add("active");

  renderList(currentItems);
  renderWheel(currentItems);
}

function finishBuildMode(result) {
  latestResult.textContent = result;
  selectedText.textContent = `${selectedClass}: ${result}`;
  title.textContent = result;
  buildResultText.textContent = result;
  renderList(currentItems, result);
  renderWheel(currentItems, result);
}

function handleSpin() {
  if (isSpinning) return;

  const items = currentItems;
  const index = randomIndex(items);
  const result = items[index];

  isSpinning = true;
  spinButton.disabled = true;
  spinTo(index, items);

  window.setTimeout(() => {
    if (mode === "class") {
      finishClassMode(result);
    } else if (phase === "class") {
      finishBuildClass(result);
    } else {
      finishBuildMode(result);
    }

    isSpinning = false;
    spinButton.disabled = false;
  }, 4500);
}

navItems.forEach((item) => {
  item.addEventListener("click", () => updateMode(item.dataset.mode));
});

spinButton.addEventListener("click", handleSpin);

renderWheel(classes);
renderList(classes);
