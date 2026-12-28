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

document.addEventListener("pointerdown", (event) => {
  if (!fireworksLayer || event.target.closest("a, button")) return;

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
