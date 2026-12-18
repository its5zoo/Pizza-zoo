import { useEffect } from "react";
export default function useEffects() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          if (!reduce.matches)
            e.target.animate([{ opacity: 0, translate: "0 36px" }, {}], {
              duration: 650,
              easing: "ease-out",
            });
          observer.unobserve(e.target);
        }
    });
    document
      .querySelectorAll(".pad>div,.pad>h2")
      .forEach((el) => observer.observe(el));
    const pull = document.querySelector(".pull");
    let timer;
    const lift = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !reduce.matches) {
          pull.classList.add("lift");
          clearTimeout(timer);
          timer = setTimeout(() => pull.classList.remove("lift"), 2100);
        }
      },
      { threshold: 0.5 },
    );
    lift.observe(pull);
    function follow(e) {
      const b = e.target.closest(".buy .pill,#build .pill");
      if (!b || reduce.matches || e.pointerType !== "mouse") return;
      const r = b.getBoundingClientRect();
      b.style.translate =
        (e.clientX - r.left - r.width / 2) * 0.11 +
        "px " +
        (e.clientY - r.top - r.height / 2) * 0.15 +
        "px";
      b.onpointerleave = () => (b.style.translate = "");
    }
    document.addEventListener("pointermove", follow);
    return () => {
      observer.disconnect();
      lift.disconnect();
      clearTimeout(timer);
      document.removeEventListener("pointermove", follow);
    };
  }, []);
}
