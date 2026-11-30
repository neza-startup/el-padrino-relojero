import { useCallback, useEffect, useRef } from "react";

let lockCount = 0;
let scrollY = 0;
let bodyStyles;

const preventBackgroundTouch = (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("dialog[open]")) {
    event.preventDefault();
  }
};

const acquireScrollLock = () => {
  if (lockCount === 0) {
    const body = document.body;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    scrollY = window.scrollY;
    bodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.addEventListener("touchmove", preventBackgroundTouch, { passive: false });
  }

  lockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    lockCount -= 1;

    if (lockCount > 0) return;

    const body = document.body;
    body.style.position = bodyStyles.position;
    body.style.top = bodyStyles.top;
    body.style.left = bodyStyles.left;
    body.style.right = bodyStyles.right;
    body.style.width = bodyStyles.width;
    body.style.overflow = bodyStyles.overflow;
    body.style.paddingRight = bodyStyles.paddingRight;
    document.removeEventListener("touchmove", preventBackgroundTouch);
    window.scrollTo(0, scrollY);
    bodyStyles = undefined;
  };
};

export default function useDialogScrollLock() {
  const releaseRef = useRef(null);

  const lockScroll = useCallback(() => {
    if (!releaseRef.current) {
      releaseRef.current = acquireScrollLock();
    }
  }, []);

  const unlockScroll = useCallback(() => {
    releaseRef.current?.();
    releaseRef.current = null;
  }, []);

  useEffect(() => unlockScroll, [unlockScroll]);

  return { lockScroll, unlockScroll };
}
