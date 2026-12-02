import { mount } from "svelte";
import App from "./App.svelte";
import "./app.css";
import "@fontsource/figtree/latin-400.css";
import "@fontsource/figtree/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/literata/latin-400.css";
import "@fontsource/literata/latin-600.css";

const target = document.getElementById("app");
if (!target) {
  throw new Error("Missing #app");
}

export const app = mount(App, { target });
