// Input: klik mouse, sentuh, dan keyboard untuk semua hotspot, inventory,
// tombol pilihan akhir, tombol mute, dan tombol Main lagi.
// Koordinat layar diubah ke koordinat canvas 1280x800.
import { CHOICES, HOTSPOTS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

function toCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

function inside(x, y, box) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function hotspotAt(x, y) {
  return HOTSPOTS.find((spot) => inside(x, y, spot)) ?? null;
}

export function createInput(canvas, state, hooks) {
  function pointFromEvent(event) {
    return toCanvas(canvas, event.clientX, event.clientY);
  }

  function inventorySlotAt(x, y) {
    if (y < 690 || y > 784) return -1;
    const index = Math.floor((x - 190) / 108);
    if (index < 0 || index >= state.inventory.length) return -1;
    if (x < 190 + index * 108 || x > 190 + index * 108 + 96) return -1;
    return index;
  }

  function choiceAt(x, y) {
    if (state.stage !== 4) return null;
    const rects = [
      { id: 'accuse', x: 330, y: 600, w: 620, h: 20 },
      { id: 'share', x: 330, y: 622, w: 620, h: 20 },
      { id: 'sell', x: 330, y: 644, w: 620, h: 20 },
    ];
    return rects.find((rect) => inside(x, y, rect))?.id ?? null;
  }

  function handlePoint(clientX, clientY) {
    const { x, y } = pointFromEvent({ clientX, clientY });
    hooks.onGesture();
    // Tombol mute di kanan atas.
    if (inside(x, y, { x: 1196, y: 52, w: 70, h: 30 })) {
      hooks.onMute();
      return;
    }
    // Tombol Main lagi di layar ending.
    if (state.stage === 5 && inside(x, y, { x: 540, y: 452, w: 200, h: 52 })) {
      hooks.onRestart();
      return;
    }
    const choice = choiceAt(x, y);
    if (choice) {
      hooks.onChoice(choice);
      return;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      hooks.onSelectItem(state.inventory[slot]);
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      hooks.onHotspot(spot.id);
      return;
    }
    hooks.onEmpty(x, y);
  }

  canvas.addEventListener('click', (event) => handlePoint(event.clientX, event.clientY));

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = pointFromEvent(event);
    const spot = hotspotAt(x, y);
    state.hover = spot ? spot.id : null;
    const overButton = (state.stage === 5 && inside(x, y, { x: 540, y: 452, w: 200, h: 52 }))
      || inside(x, y, { x: 1196, y: 52, w: 70, h: 30 })
      || choiceAt(x, y) !== null
      || inventorySlotAt(x, y) >= 0;
    canvas.style.cursor = spot || overButton ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
      return;
    }
    if (state.stage === 5 && (event.key === 'r' || event.key === 'R' || event.key === 'Enter')) {
      hooks.onRestart();
      return;
    }
    if (state.stage === 4 && ['1', '2', '3'].includes(event.key)) {
      hooks.onChoice(CHOICES[Number(event.key) - 1].id);
      return;
    }
    const spot = HOTSPOTS.find((item) => item.key === event.key);
    if (spot) {
      hooks.onGesture();
      hooks.onHotspot(spot.id);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focusIndex = (state.focusIndex + 1) % HOTSPOTS.length;
      state.hover = HOTSPOTS[state.focusIndex].id;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const focused = HOTSPOTS[state.focusIndex];
      if (focused && state.hover) {
        event.preventDefault();
        hooks.onGesture();
        hooks.onHotspot(focused.id);
      }
    }
  });

  return { hotspotAt, inventorySlotAt };
}
