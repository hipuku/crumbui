// Drawn on a "server" first and then picked up by React, as in Next.js. What React complains about goes into window.said
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Examples } from "./examples";

const said: string[] = [], tell = console.error;
console.error = (...words: unknown[]) => { said.push(words.join(" ")); tell(...words); };
const app = document.getElementById("app")!, page = <StrictMode><Examples /></StrictMode>;
app.innerHTML = renderToString(page);
hydrateRoot(app, page);
Object.assign(window, { said });
