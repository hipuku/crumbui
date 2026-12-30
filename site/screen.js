// The kit's own scripts, running inside the small screen. Nothing here is changed for it
import { modal } from '../src/dialog/modal.js';
import { drag } from '../src/drawer/drag.js';
import { menu } from '../src/menu/menu-list.js';
import { popover } from '../src/popover/popover-panel.js';
import { tooltip } from '../src/tooltip/tip.js';
import { toast } from '../src/toast/toast.js';
import { select } from '../src/select/select-html.js';
import { textArea } from '../src/text-area/text-area-html.js';
window.kit = { modal, drag, menu, popover, tooltip, toast };
// Fields inside a Dialog, a Drawer or a Popover work too, with the kit's own list
window.fields = page => { for (const [css, run] of [['.crumb-select', select], ['.crumb-text-area', textArea]]) page.querySelectorAll(css).forEach(f => run(f)); };
