const KEYBOARD_FOCUS_ATTRIBUTE = "data-keyboard-focus";

export const trackKeyboardFocus = () => {
  const root = document.documentElement;

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab") root.setAttribute(KEYBOARD_FOCUS_ATTRIBUTE, "");
    },
    true,
  );
  document.addEventListener(
    "pointerdown",
    () => root.removeAttribute(KEYBOARD_FOCUS_ATTRIBUTE),
    true,
  );
};
