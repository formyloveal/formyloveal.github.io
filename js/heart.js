const heart = document.getElementById("heart");

const words = ["Love you", "forever", "you're amazing", "I adore you", "I love you"];
const points = [];
const step = 0.105;

for (let y = 1.35; y >= -1.25; y -= step) {
  for (let x = -1.45; x <= 1.45; x += step) {
    const v = Math.pow(x * x + y * y - 1, 3) - x * x * Math.pow(y, 3);
    if (v <= 0) {
      const px = 50 + x * 31;
      const py = 53 - y * 35;
      const centerBoost = 1 - Math.min(1, Math.hypot(x, y) / 1.55);
      points.push({ x: px, y: py, boost: centerBoost });
    }
  }
}

function makeHeart() {
  const fragment = document.createDocumentFragment();

  points.forEach((point, index) => {
    const span = document.createElement("span");
    span.className = "heart-word";
    span.textContent = words[(index + Math.floor(point.x)) % words.length];

    const delay = Math.random() * 900 + point.y * 4;
    const hue = 336 + Math.random() * 15;
    const light = 50 + point.boost * 34 + Math.random() * 8;
    const opacity = 0.56 + point.boost * 0.42;
    const rot = (Math.random() * 10 - 5).toFixed(2) + "deg";

    span.style.setProperty("--x", point.x.toFixed(3));
    span.style.setProperty("--y", point.y.toFixed(3));
    span.style.setProperty("--delay", delay.toFixed(0));
    span.style.setProperty("--hue", hue.toFixed(1));
    span.style.setProperty("--light", light.toFixed(1) + "%");
    span.style.setProperty("--opacity", opacity.toFixed(2));
    span.style.setProperty("--rot", rot);
    fragment.appendChild(span);
  });

  const center = document.createElement("div");
  center.className = "center-text";
  center.textContent = "I love you, Al.";
  fragment.appendChild(center);

  heart.innerHTML = "";
  heart.appendChild(fragment);
}

makeHeart();

window.addEventListener("mousemove", (event) => {
  if (!heart.classList.contains("show")) return;
  const x = (event.clientX / window.innerWidth - 0.5) * 10;
  const y = (event.clientY / window.innerHeight - 0.5) * -8;
  heart.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
});
