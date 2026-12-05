/* Asmionix entry point: runs in the same order as the original single-file build. */
import { applyImages } from './config/images.js';
import { initArt } from './modules/art.js';
import { initScroll, navTheme } from './modules/scroll.js';
import { initScenes } from './modules/scenes.js';
import { initUI } from './modules/ui.js';
import { initFAQ } from './modules/faq.js';
import { initAudit } from './modules/audit.js';
import { initNewsletter } from './modules/newsletter.js';

applyImages();
initArt();
initScroll();
initScenes();
initUI();
initFAQ();
initAudit();
initNewsletter();
navTheme();
