import ReactDOM from "react-dom";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import App from "./App";
import { loadPage } from "./components/routes";
import reportWebVitals from "./reportWebVitals.js";
import GA4React from "react-ga4";

const measurementId = process.env.REACT_APP_GOOGLE_ANALYTICS_MEASUREMENT_ID;
if (measurementId) GA4React.initialize(measurementId);

const root = document.getElementById("root");
root.setAttribute("data-started", "");
const render = root.hasChildNodes() ? ReactDOM.hydrate : ReactDOM.render;
loadPage(window.location.pathname).then(initialPage => {
  render(
    <HelmetProvider>
      <BrowserRouter>
        <App initialPage={initialPage} />
      </BrowserRouter>
    </HelmetProvider>,
    root
  );
}).catch(error => {
  // The static page still has native navigation, phone and email links.
  document.getElementById("static-controls").media = "all";
  const notice = document.getElementById("startup-error");
  notice.hidden = false;
  notice.querySelector("button").onclick = () => window.location.reload();
  console.error("Could not start page", error);
});
reportWebVitals();
