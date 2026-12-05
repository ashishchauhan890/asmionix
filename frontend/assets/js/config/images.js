/* Every image on the site is set from this file.
   Brand graphics (blueprint scene, AI-team and workflow infographics) are real files in assets/images/.
   Photos were not supplied, so those entries are labelled placehold.co images in the brand's lilac/indigo tones.
   To use a real photo: drop it in assets/images/ and replace the entry, e.g.
     portrait: 'assets/images/portrait.jpg',
   The comment on each line is the suggested file name, size and subject. */

const ph = (w, h, bg, fg, text) =>
  `https://placehold.co/${w}x${h}/${bg}/${fg}?text=${encodeURIComponent(text).replace(/%20/g, '+')}`;

export const IMAGES = {
  meadow:   'assets/images/blueprint-scene.svg',                                     // brand graphic: connected-system blueprint
  portrait: ph(1600, 1000, '2A1FB0', '2A1FB0', ' '),                                  // portrait.jpg      1600×1000 · owner at their desk, laptop open, calm light
  ritual1:  ph(640, 690, 'E3DEFF', '2A1FB0', 'Audit call: owner and Asmionix'),       // process-audit.jpg   640×690
  ritual2:  ph(640, 690, 'D9D3FF', '2A1FB0', 'Workflow map on a whiteboard'),         // process-build.jpg   640×690
  ritual3:  ph(640, 690, 'CFC8FF', '2A1FB0', 'Team training session'),                // process-launch.jpg  640×690
  ritual4:  ph(640, 690, 'C4BCFF', '2A1FB0', 'Results report on a laptop'),           // process-measure.jpg 640×690
  g1: 'assets/images/content/ai-team-light.jpg',                                       // brand: "Your AI team, built for you"
  g2: 'assets/images/content/workflow-infographic-light.jpg',                          // brand: "From your data to finished content"
  g3: 'assets/images/content/ai-team-dark.jpg',
  g4: 'assets/images/content/workflow-infographic-dark.jpg',
  g5: 'assets/images/blueprint-scene.svg',
  // Client photos for the reviews section: assets/images/clients/<name>.jpg, square, at least 160×160,
  // used only with the client's permission. Until then each shows a neutral placeholder.
  av1: 'assets/images/clients/placeholder.svg', av2: 'assets/images/clients/placeholder.svg',
  av3: 'assets/images/clients/placeholder.svg', av4: 'assets/images/clients/placeholder.svg',
  av5: 'assets/images/clients/placeholder.svg', av6: 'assets/images/clients/placeholder.svg',
};

export function applyImages() {
  document.querySelectorAll('[data-img]').forEach((el) => {
    const src = IMAGES[el.dataset.img];
    if (src) el.src = src;
  });
}
