// Prism colours every `language-*` block on the page as soon as it loads, unless it's told not to.
// The code drawer colours its own code, and Prism changing the server-rendered HTML before React attaches
// to it breaks hydration. Imported before Prism, so Prism reads it as it starts.
if (typeof window !== "undefined") {
  (window as { Prism?: { manual?: boolean } }).Prism = { manual: true };
}

export {};
