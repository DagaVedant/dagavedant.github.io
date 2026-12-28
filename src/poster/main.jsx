import ReactDOM from "react-dom/client";
import Poster from "./Poster";
import "./poster.css";

// Old links like /#about.md pointed into the editor, which now lives at /ide/.
if (/^#\/?.*[./]/.test(window.location.hash)) {
  window.location.replace(`/ide/${window.location.hash}`);
} else {
  ReactDOM.createRoot(document.getElementById("root")).render(<Poster />);
}
