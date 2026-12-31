const listItems = [
  "Ella es la uruguaya más linda del mundo; no hay duda, ni aquí ni en ningún otro país.",
  "Pienso que es preciosa; cuando la imagino en mi cabeza, me quedo sin aire.",
  "Imagino que le gusta patinar; se debe ver tan libre y hermosa sobre ruedas.",
  "Imagino que lee libros hermosos y que guarda universos enteros en su mente.",
  "Imagino que ama los atardeceres; ahora yo miro el cielo solo para encontrarla.",
  "Pienso que ama contemplar el mar, como un agua inmensa y calma que también me llama.",
  "Imagino que ama los fuegos artificiales: llenan la noche de ruido y luz, igual que su alma.",
  "Le gusta mi risa; antes casi no reía en español y ella me dio voz.",
  "Por ella ahora sé decir cosas que antes no sabía; mi idioma nació de amarla.",
  "Imagino su acento uruguayo, tan bonito que hasta duele escucharlo.",
  "Cuando habla de sus libros, me quedo escuchándola y la imagino respirando cerca.",
  "El sol naranja del atardecer me hace pensar en Al como una promesa.",
  "El mar es azul, y en mi mente ella es mi hogar más seguro.",
  "Los fuegos artificiales duran poco, pero a ella la imagino quedándose para siempre.",
  "Patinar parece difícil, pero imagino que ella lo convierte en poesía en movimiento.",
  "Si ella se ríe con mi risa, ya gané el día, aunque la distancia me rompa.",
  "Me enseñó palabras sin querer, y todas terminan en su nombre.",
  "Imagino que es linda de rostro y de corazón, más real que cualquier sueño.",
  "Cada página que lee la hace más ella en mi cabeza y más mía en mi pecho.",
  "Ver el mar con ella sería el mejor plan que imagino en toda mi vida.",
  "Cuando hay luces en el cielo, imagino su rostro y no necesito nada más.",
  "No hablo perfecto, pero con ella sí quiero hablar hasta quedarnos sin aire.",
  "Imagino cómo disfruta las cosas pequeñas, y eso me enamora despacio.",
  "Al hace que nada duela; ella hace que la vida duela menos.",
  "Nunca la vi en persona, pero la amo igual: entera y sin vuelta atrás."
];

const listEl = document.getElementById("loveList");

function renderList() {
  const fragment = document.createDocumentFragment();

  listItems.forEach((text, index) => {
    const li = document.createElement("li");
    li.className = "love-item";
    li.style.setProperty("--delay-step", Math.min(index, 12));

    const num = document.createElement("span");
    num.className = "love-item-index";
    num.textContent = String(index + 1).padStart(2, "0");

    const body = document.createElement("p");
    body.className = "love-item-text";
    body.textContent = text;

    const heart = document.createElement("span");
    heart.className = "love-item-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";

    li.append(num, body, heart);
    fragment.appendChild(li);
  });

  listEl.innerHTML = "";
  listEl.appendChild(fragment);
}

renderList();

const fireworksLayer = document.querySelector(".fireworks");
let nextIsPurple = true;
let clickCount = 0;

function spawnTextFirework(clientX, clientY) {
  // Keep the large message safely inside the viewport edges so it is always readable
  const marginX = Math.min(180, window.innerWidth * 0.28);
  const marginY = Math.min(90, window.innerHeight * 0.14);
  const x = Math.min(Math.max(clientX, marginX), window.innerWidth - marginX);
  const y = Math.min(Math.max(clientY, marginY), window.innerHeight - marginY);

  // Accompanying mixed purple + green spark burst behind the phrase
  const burst = document.createElement("div");
  burst.className = "firework firework-click fw-mixed";
  burst.style.setProperty("--x", `${x}px`);
  burst.style.setProperty("--y", `${y}px`);
  fireworksLayer.appendChild(burst);

  const removeBurst = () => burst.remove();
  burst.addEventListener("animationend", removeBurst, { once: true });
  setTimeout(removeBurst, 1300);

  // Alternating purple and green glowing letters
  const textEl = document.createElement("div");
  textEl.className = "firework-text-burst";
  textEl.setAttribute("aria-hidden", "true");
  textEl.style.setProperty("--x", `${x}px`);
  textEl.style.setProperty("--y", `${y}px`);

  const phrase = "Te amo, Al";
  const chars = [...phrase];
  const mid = (chars.length - 1) / 2;
  let colorIndex = 0;

  chars.forEach((ch, idx) => {
    if (ch === " ") {
      textEl.appendChild(document.createTextNode(" "));
      return;
    }
    const letter = document.createElement("span");
    letter.className = `fw-letter ${colorIndex % 2 === 0 ? "fw-letter-purple" : "fw-letter-green"}`;
    letter.textContent = ch;

    // Launch each letter radially with organic arc, tilt, slight drift, and gravity fall
    const offset = idx - mid;
    const startX = -offset * 24;
    const startY = ((colorIndex % 2 === 0) ? 14 : -14);
    const delay = Math.abs(offset) * 28;
    const fall = 20 + (colorIndex % 3) * 8;
    const rot = ((colorIndex % 2 === 0 ? -1 : 1) * (5 + Math.random() * 8)).toFixed(1);
    const startRot = (Number(rot) * 2.4).toFixed(1);
    const arcY = (Math.pow(offset / mid, 2) * 14 - 7 + (Math.random() * 8 - 4)).toFixed(1);
    const drift = (offset * 2.6).toFixed(1);

    letter.style.setProperty("--sx", `${startX.toFixed(0)}px`);
    letter.style.setProperty("--sy", `${startY}px`);
    letter.style.setProperty("--ey", `${arcY}px`);
    letter.style.setProperty("--rot", `${rot}deg`);
    letter.style.setProperty("--srot", `${startRot}deg`);
    letter.style.setProperty("--drift", `${drift}px`);
    letter.style.setProperty("--ld", `${Math.round(delay)}ms`);
    letter.style.setProperty("--fall", `${fall}px`);

    colorIndex += 1;
    textEl.appendChild(letter);
  });

  fireworksLayer.appendChild(textEl);

  const removeText = () => textEl.remove();
  textEl.addEventListener("animationend", removeText, { once: true });
  setTimeout(removeText, 3200);
}

document.addEventListener("pointerdown", (event) => {
  if (!fireworksLayer || event.target.closest("a, button")) return;

  clickCount += 1;

  if (clickCount % 10 === 0) {
    spawnTextFirework(event.clientX, event.clientY);
    return;
  }

  const burst = document.createElement("div");
  const colorClass = nextIsPurple ? "fw-purple" : "fw-green";
  nextIsPurple = !nextIsPurple;

  burst.className = `firework firework-click ${colorClass}`;
  burst.style.setProperty("--x", `${event.clientX}px`);
  burst.style.setProperty("--y", `${event.clientY}px`);

  fireworksLayer.appendChild(burst);

  const remove = () => burst.remove();
  burst.addEventListener("animationend", remove, { once: true });
  setTimeout(remove, 1300);
});
