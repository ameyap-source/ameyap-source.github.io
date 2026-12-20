import { hydrateRoot } from "react-dom/client"
import WhizQuiz from "./WhizQuiz.tsx"
hydrateRoot(document.getElementById("app"), <WhizQuiz logo="whizible-logo.png" resume />)
