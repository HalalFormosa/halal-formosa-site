import type { Router } from "vue-router";

/** Scrolls to a homepage section, going to the homepage first when needed. */
export const goToSection = async (router: Router, id: string) => {
  if (router.currentRoute.value.path !== "/") {
    await router.push({ path: "/", hash: `#${id}` }); // scrollBehavior does the rest
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
};
