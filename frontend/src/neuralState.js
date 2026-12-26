// Shared mutable animation state for the single unified requestAnimationFrame loop.
// Mutating this object triggers ZERO React re-renders.

export const neuralState = {
  // 'hero' | 'encoding' | 'hidden' | 'projects' | 'post' | 'contact'
  stage: "hero",
  encodingProgress: 0,
  hiddenProgress: 0,
  projectsFloatIdx: 0,
  postProgress: 0,
  // Registered by SceneHiddenLayers to position the 4 node-attached skill labels
  onHiddenProject: null,
};

export function setNeuralStage(stage) {
  neuralState.stage = stage;
}
