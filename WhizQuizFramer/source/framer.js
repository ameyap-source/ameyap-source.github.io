// Stand-in for Framer's own module, so the same component runs on GitHub Pages.
export const addPropertyControls = () => {}
export const ControlType = new Proxy({}, { get: (_, k) => k })
export const RenderTarget = { canvas: "CANVAS", current: () => "PREVIEW" }
