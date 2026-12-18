import { useLayoutEffect, useRef } from "react";
import { Btn } from "./Cart";
export default function Drawer({ title, close, busy, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) {
      dialog.showModal();
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
        dialog.animate([{ translate: "100% 0" }, {}], {
          duration: 400,
          easing: "cubic-bezier(.2,.75,.18,1)",
        });
    }
    dialog.scrollTop = 0;
    dialog.querySelector(".top button").focus({ preventScroll: true });
  }, [title]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalTitle"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientX < ref.current.getBoundingClientRect().left
        )
          close();
      }}
    >
      <div className="row top">
        <h2 id="modalTitle">{title}</h2>
        <Btn
          act="close"
          style="round"
          aria-label="Close"
          run={close}
          disabled={busy}
        >
          ×
        </Btn>
      </div>
      <div inert={busy} style={{ display: "contents" }}>
        {children}
      </div>
    </dialog>
  );
}
