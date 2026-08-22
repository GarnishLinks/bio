const options = document.querySelectorAll("#options .option");
const optionsSection = document.querySelector("#options");
const frame = document.querySelector(".mobile-frame");

let activeCard = null;
let cardIsOpen = false;

options.forEach((option) => {
  const card = option.querySelector(".details");
  const close = card.querySelector(".close-btn");

  // باز کردن card
  option.addEventListener("click", (event) => {
    // اگر کلیک داخل card باشد، card دوباره باز نشود
    if (event.target.closest(".details")) return;

    // اگر همین card باز است، کاری نکن
    if (activeCard === card) return;

    // اگر card دیگری باز است، آن را ببند
    if (activeCard) {
      activeCard.classList.remove("active");
    }

    const rect = frame.getBoundingClientRect();

    optionsSection.style.setProperty("--frame-width", `${rect.width}px`);
    optionsSection.style.setProperty("--frame-height", `${rect.height}px`);

    card.style.position = "fixed";
    card.style.left = `${rect.left + rect.width / 2}px`;
    card.style.top = `${rect.top + rect.height / 2}px`;

    // باز کردن card
    card.classList.add("active");
    optionsSection.classList.add("details-open");

    activeCard = card;

    // فقط یک history entry برای حالت باز ایجاد کن
    if (!cardIsOpen) {
      history.pushState({ cardOpen: true }, "");
      cardIsOpen = true;
    }
  });

  // بستن با close-btn
  close.addEventListener("click", (event) => {
    event.stopPropagation();

    card.classList.remove("active");
    card.classList.add("closing");

    setTimeout(() => {
      card.classList.remove("closing");
    }, 300);

    optionsSection.classList.remove("details-open");

    activeCard = null;

    if (cardIsOpen) {
      history.back();
    }
  });
});

// بستن با دکمه Back مرورگر
window.addEventListener("popstate", () => {
  if (activeCard) {
    activeCard.classList.remove("active");
    activeCard.classList.add("closing");

    const card = activeCard;

    setTimeout(() => {
      card.classList.remove("closing");
    }, 300);
  }

  optionsSection.classList.remove("details-open");

  activeCard = null;
  cardIsOpen = false;
});
