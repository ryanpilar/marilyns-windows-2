import ReactDOM from "react-dom";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals.js";
import GA4React from "react-ga4";

GA4React.initialize(process.env.REACT_APP_GOOGLE_ANALYTICS_MEASUREMENT_ID);

const root = document.getElementById("root");
const render = root.hasChildNodes() ? ReactDOM.hydrate : ReactDOM.render;
render(
  <HelmetProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </HelmetProvider>,
  root
);
reportWebVitals();
