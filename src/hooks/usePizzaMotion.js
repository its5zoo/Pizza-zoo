import { useState, useRef, useLayoutEffect } from "react";
import { menu } from "../../shared/menu";
import { src, sources } from "../components/Food";
// Keep the initial request identical to the one discovered by the HTML parser.
const heroPreload = document.querySelector('link[rel="preload"][as="image"]');
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function animate(el, from, duration = 550) {
  if (!reduce.matches)
    el.animate([from, {}], { duration, easing: "cubic-bezier(.2,.75,.18,1)" });
}

export function usePizzaMotion(flavours) {
  const [index, setIndex] = useState(0);
  const homeRef = useRef(null),
    api = useRef(null);
  useLayoutEffect(() => {
    const home = homeRef.current,
      rotor = home.querySelector(".rotor");
    const $ = (selector) => home.querySelector(selector);
    const controller = new AbortController();
    const { signal } = controller;
    let current = 0;
    let drag,
      ignoreClick = false,
      rest = 0,
      angle = 0,
      velocity = 0,
      spinFrame = 0,
      spinTime = 0;
    function spin() {
      if (reduce.matches) {
        angle = rest;
        velocity = 0;
        rotor.style.rotate = "";
        return;
      }
      if (spinFrame) return;
      spinTime = performance.now();
      function tick(now) {
        spinFrame = 0;
        if (reduce.matches) {
          spin();
          return;
        }
        const dt = Math.max(0, Math.min(0.05, (now - spinTime) / 1000));
        spinTime = now;
        // Exact critically damped spring, with a faster response under the pointer.
        const goal = rest + (drag?.offset || 0);
        const frequency = drag ? 42 : 10;
        const distance = angle - goal;
        const impulse = velocity + frequency * distance;
        const decay = Math.exp(-frequency * dt);
        angle = goal + (distance + impulse * dt) * decay;
        velocity = (velocity - frequency * impulse * dt) * decay;
        if (Math.abs(angle - goal) < 0.025 && Math.abs(velocity) < 0.2) {
          angle = goal;
          velocity = 0;
        } else spinFrame = requestAnimationFrame(tick);
        rotor.style.rotate = angle + "deg";
      }
      spinFrame = requestAnimationFrame(tick);
    }
    function changePhoto(m, dir, first) {
      const img = new Image();
      img.draggable = false;
      img.alt = m.name;
      img.fetchPriority = "high";
      img.decoding = "async";
      img.sizes = heroPreload.imageSizes;
      img.srcset = m.id === 0 ? heroPreload.imageSrcset : sources(m.id);
      img.src = src(m.id);
      if (first || reduce.matches) {
        rotor.replaceChildren(img);
        if (first && !reduce.matches) {
          angle = -30;
          rotor.style.rotate = "-30deg";
          spin();
        }
        return;
      }
      rest -= dir * 90;
      spin();
      // Let the previous pizza remain opaque underneath until the new image is ready.
      rotor.append(img);
      img.style.opacity = 0;
      img
        .decode()
        .catch(() => {})
        .then(() => {
          if (!img.isConnected) return;
          img.style.opacity = "";
          if (reduce.matches) {
            if (img === rotor.lastChild) rotor.replaceChildren(img);
            return;
          }
          img
            .animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 540,
              easing: "cubic-bezier(.36,0,.18,1)",
            })
            .finished.then(() => {
              while (img.previousSibling) img.previousSibling.remove();
            });
        });
    }
    function slide(n, first = false) {
      if (!first && current === (n + 6) % 6) return;
      const dir = n < current ? -1 : 1;
      current = (n + 6) % 6;

      changePhoto(menu[flavours[current]], dir, first);
      setIndex(current);
    }
    api.current = { slide, canTap: () => !ignoreClick };
    slide(0, true);
    let wheelSum = 0,
      lastWheel = -Infinity,
      lastSlide = -Infinity;
    home.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || !e.cancelable) return;
        const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!horizontal && !e.target.closest("#pizza")) return;
        // Consume the entire gesture, including small trackpad deltas and cooldown frames.
        e.preventDefault();
        stopPage();
        if (drag) return;
        const now = performance.now();
        const delta =
          (horizontal ? e.deltaX : e.deltaY) *
          (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        if (now - lastWheel > 160 || Math.sign(delta) !== Math.sign(wheelSum))
          wheelSum = 0;
        lastWheel = now;
        if (now - lastSlide < 420) return;
        wheelSum += delta;
        if (Math.abs(wheelSum) >= 38) {
          slide(current + Math.sign(wheelSum));
          lastSlide = now;
          wheelSum = 0;
        }
      },
      { passive: false, signal },
    );

    // Smooth stepped mouse-wheel input. Preserve native touch momentum, zoom,
    // keyboard navigation, dialog scrolling and fine trackpad movement.
    let pageFrame = 0,
      targetY = 0,
      positionY = 0,
      pageTime = 0;
    function stopPage() {
      cancelAnimationFrame(pageFrame);
      pageFrame = 0;
    }
    function glide(now) {
      if (
        document.querySelector("dialog[open]") ||
        reduce.matches ||
        Math.abs(scrollY - positionY) > 2
      ) {
        stopPage();
        return;
      }
      const dt = Math.min(50, Math.max(0, now - pageTime));
      pageTime = now;
      positionY += (targetY - positionY) * (1 - Math.exp(-dt / 103));
      if (Math.abs(targetY - positionY) < 0.55) positionY = targetY;
      window.scrollTo({ top: positionY, behavior: "instant" });
      pageFrame = positionY === targetY ? 0 : requestAnimationFrame(glide);
    }
    window.addEventListener(
      "wheel",
      (e) => {
        if (
          e.defaultPrevented ||
          e.ctrlKey ||
          e.shiftKey ||
          document.querySelector("dialog[open]") ||
          reduce.matches ||
          !e.cancelable ||
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
          e.target.closest("select,input")
        ) {
          stopPage();
          return;
        }
        const delta =
          e.deltaY *
          (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        if (!pageFrame && Math.abs(delta) < 50) return;
        e.preventDefault();
        if (!pageFrame || Math.sign(delta) !== Math.sign(targetY - positionY)) {
          positionY = targetY = scrollY;
          pageTime = performance.now();
        }
        targetY = Math.max(
          0,
          Math.min(
            document.documentElement.scrollHeight - innerHeight,
            targetY + delta,
          ),
        );
        if (!pageFrame) pageFrame = requestAnimationFrame(glide);
      },
      { passive: false, signal },
    );
    for (const event of ["pointerdown", "keydown", "hashchange", "resize"])
      window.addEventListener(event, stopPage, {
        capture: true,
        passive: true,
        signal,
      });
    home.onpointerdown = (e) => {
      if (!e.isPrimary || e.button || e.target.closest(".controls,.buy,a"))
        return;
      drag = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        offset: 0,
        onPizza: !!e.target.closest("#pizza"),
      };
      ignoreClick = false;
      e.target.setPointerCapture(e.pointerId);
    };
    function dragDistance(e) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6)
        drag.axis = drag.onPizza && Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      return drag.axis === "y" ? dy : dx;
    }
    home.onpointermove = (e) => {
      if (drag && drag.id === e.pointerId) {
        const dx = dragDistance(e);
        if (Math.abs(dx) > 6) ignoreClick = true;
        drag.offset =
          68 * Math.tanh(dx / Math.max(165, home.clientWidth * 0.24));
        spin();
      } else if (!reduce.matches && e.pointerType === "mouse") {
        $(".floating").style.translate =
          (e.clientX / innerWidth - 0.5) * 24 +
          "px " +
          (e.clientY / innerHeight - 0.5) * 18 +
          "px";
      }
    };
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const distance = dragDistance(e);
      const threshold = drag.onPizza
        ? 38
        : Math.max(38, Math.abs(e.clientY - drag.y));
      drag = null;
      if (e.type === "pointerup" && Math.abs(distance) > threshold) {
        ignoreClick = true;
        slide(current - Math.sign(distance));
      } else spin();
      setTimeout(() => (ignoreClick = false), 80);
    }
    home.onpointerup =
      home.onpointercancel =
      home.onlostpointercapture =
        release;
    reduce.addEventListener(
      "change",
      () => {
        stopPage();
        spin();
        scrollEffects();
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (
          !document.querySelector("dialog[open]") &&
          scrollY < home.offsetHeight / 2 &&
          !e.target.matches("input") &&
          ["ArrowLeft", "ArrowRight"].includes(e.key)
        )
          slide(current + (e.key === "ArrowRight" ? 1 : -1));
      },
      { signal },
    );
    function scrollEffects() {
      if (reduce.matches) {
        $(".stage").style.transform = "";
        return;
      }
      if (scrollY < home.offsetHeight + 100) {
        const v = scrollY / home.offsetHeight;
        $(".stage").style.transform =
          `scale(${1 + v * 0.14}) rotate(${v * 32}deg)`;
      }
    }

    window.addEventListener("scroll", scrollEffects, { signal, passive: true });
    scrollEffects();
    return () => {
      controller.abort();
      stopPage();
      cancelAnimationFrame(spinFrame);
      home.onpointerdown =
        home.onpointermove =
        home.onpointerup =
        home.onpointercancel =
        home.onlostpointercapture =
          null;
      rotor.replaceChildren();
    };
  }, [flavours]);
  useLayoutEffect(() => {
    const home = homeRef.current;
    document.body.classList.toggle("sun", flavours[index] === 6);
    home.querySelectorAll(".floating div").forEach((el, i) =>
      animate(
        el,
        {
          opacity: 0,
          transform: "translateY(75px) rotate(-86deg) scale(.2)",
        },
        580 + i * 120,
      ),
    );
    home
      .querySelectorAll("#tag,h1 span,#copy p,.buy")
      .forEach((el, i) =>
        animate(
          el,
          { opacity: 0, translate: "0 26px", clipPath: "inset(0 0 100% 0)" },
          420 + 80 * i,
        ),
      );
    return () => document.body.classList.remove("sun");
  }, [index, flavours]);
  return {
    index,
    homeRef,
    slide: (n) => api.current.slide(n),
    canTap: () => api.current.canTap(),
  };
}
