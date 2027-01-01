import "beercss";
import "../src/styles.css";
import "./app.css";
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, {
  target: document.body,
});
