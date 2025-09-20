const canvas = document.querySelector('#canvas');
const imageUpload = document.querySelector('#image-upload');
const exportButton = document.querySelector('#export-button');
const exportDialog = document.querySelector('#export-dialog');
const exportOutput = document.querySelector('#export-output');
const downloadExportButton = document.querySelector('#download-export');

const selectionControls = document.querySelector('#selection-controls');
const rotationInput = document.querySelector('#rotation-input');
const hoverEffectSelect = document.querySelector('#hover-effect');
const animationLoopSelect = document.querySelector('#animation-loop');
const layerUpButton = document.querySelector('#layer-up');
const layerDownButton = document.querySelector('#layer-down');
const deleteButton = document.querySelector('#delete-element');

let elements = [];
let selectedId = null;
let dragState = null;

function uid() {
  return `el-${Math.random().toString(36).slice(2, 9)}`;
}

function createElement({ src, width, height }) {
  const id = uid();
  const maxZ = elements.reduce((acc, el) => Math.max(acc, el.zIndex), 0);
  const elementData = {
    id,
    type: 'image',
    src,
    x: canvas.clientWidth / 2 - Math.min(width, 240) / 2,
    y: canvas.clientHeight / 2 - Math.min(height, 240) / 2,
    rotation: 0,
    scale: 1,
    hoverEffect: 'none',
    animation: 'none',
    zIndex: maxZ + 1,
    width: Math.min(width, 240),
    height: Math.min(height, 240),
  };

  elements.push(elementData);
  const node = renderElement(elementData);
  canvas.appendChild(node);
  selectElement(id);
}

function renderElement(element) {
  let dom = document.querySelector(`[data-id="${element.id}"]`);
  if (!dom) {
    dom = document.createElement('div');
    dom.classList.add('canvas-element');
    dom.dataset.id = element.id;

    const hoverWrapper = document.createElement('div');
    hoverWrapper.classList.add('hover-wrapper');

    const animWrapper = document.createElement('div');
    animWrapper.classList.add('anim-wrapper');

    const img = document.createElement('img');
    img.src = element.src;
    img.alt = '';
    animWrapper.appendChild(img);
    hoverWrapper.appendChild(animWrapper);
    dom.appendChild(hoverWrapper);

    dom.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      selectElement(element.id);
      startDrag(event, element.id);
    });
  }

  updateElementDom(dom, element);
  return dom;
}

function updateElementDom(dom, element) {
  dom.style.left = `${element.x}px`;
  dom.style.top = `${element.y}px`;
  dom.style.transform = `rotate(${element.rotation}deg)`;
  dom.style.zIndex = element.zIndex;

  const hoverWrapper = dom.querySelector('.hover-wrapper');
  const animWrapper = dom.querySelector('.anim-wrapper');

  if (hoverWrapper) {
    hoverWrapper.classList.remove('hover-rotate', 'hover-grow', 'hover-rotate-grow');
    if (element.hoverEffect !== 'none') {
      hoverWrapper.classList.add(element.hoverEffect);
    }
  }

  if (animWrapper) {
    animWrapper.classList.remove('anim-breathe', 'anim-rotate', 'anim-pulse');
    if (element.animation !== 'none') {
      animWrapper.classList.add(element.animation);
    }

    const img = animWrapper.querySelector('img');
    if (img) {
      img.style.width = `${element.width}px`;
      img.style.height = 'auto';
    }
  }

  if (selectedId === element.id) {
    dom.classList.add('selected');
  } else {
    dom.classList.remove('selected');
  }
}

function selectElement(id) {
  selectedId = id;
  for (const element of elements) {
    const dom = document.querySelector(`[data-id="${element.id}"]`);
    if (dom) {
      if (element.id === id) {
        dom.classList.add('selected');
      } else {
        dom.classList.remove('selected');
      }
    }
  }
  const element = elements.find((el) => el.id === id);
  if (element) {
    selectionControls.hidden = false;
    rotationInput.value = element.rotation;
    hoverEffectSelect.value = element.hoverEffect;
    animationLoopSelect.value = element.animation;
  } else {
    selectionControls.hidden = true;
  }
}

function clearSelection() {
  selectedId = null;
  selectionControls.hidden = true;
  canvas.querySelectorAll('.canvas-element').forEach((node) => {
    node.classList.remove('selected');
  });
}

function startDrag(event, id) {
  const element = elements.find((el) => el.id === id);
  if (!element) return;

  event.preventDefault();
  const canvasRect = canvas.getBoundingClientRect();
  dragState = {
    id,
    pointerId: event.pointerId,
    offsetX: event.clientX - canvasRect.left - element.x,
    offsetY: event.clientY - canvasRect.top - element.y,
  };
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
}

function onPointerMove(event) {
  if (!dragState) return;
  if (event.pointerId !== dragState.pointerId) return;
  const element = elements.find((el) => el.id === dragState.id);
  if (!element) return;

  const canvasRect = canvas.getBoundingClientRect();
  element.x = event.clientX - canvasRect.left - dragState.offsetX;
  element.y = event.clientY - canvasRect.top - dragState.offsetY;
  const dom = document.querySelector(`[data-id="${element.id}"]`);
  if (dom) {
    updateElementDom(dom, element);
  }
}

function endDrag(event) {
  if (!dragState) return;
  if (event.pointerId !== dragState.pointerId) return;
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', endDrag);
  window.removeEventListener('pointercancel', endDrag);
  dragState = null;
}

canvas.addEventListener('pointerdown', () => {
  clearSelection();
});

rotationInput.addEventListener('input', () => {
  if (!selectedId) return;
  const element = elements.find((el) => el.id === selectedId);
  if (!element) return;
  element.rotation = Number(rotationInput.value);
  const dom = document.querySelector(`[data-id="${element.id}"]`);
  if (dom) updateElementDom(dom, element);
});

hoverEffectSelect.addEventListener('change', () => {
  if (!selectedId) return;
  const element = elements.find((el) => el.id === selectedId);
  if (!element) return;
  element.hoverEffect = hoverEffectSelect.value;
  const dom = document.querySelector(`[data-id="${element.id}"]`);
  if (dom) updateElementDom(dom, element);
});

animationLoopSelect.addEventListener('change', () => {
  if (!selectedId) return;
  const element = elements.find((el) => el.id === selectedId);
  if (!element) return;
  element.animation = animationLoopSelect.value;
  const dom = document.querySelector(`[data-id="${element.id}"]`);
  if (dom) updateElementDom(dom, element);
});

layerUpButton.addEventListener('click', () => adjustLayer(1));
layerDownButton.addEventListener('click', () => adjustLayer(-1));

deleteButton.addEventListener('click', () => {
  if (!selectedId) return;
  const index = elements.findIndex((el) => el.id === selectedId);
  if (index === -1) return;
  const [removed] = elements.splice(index, 1);
  const dom = document.querySelector(`[data-id="${removed.id}"]`);
  if (dom) dom.remove();
  clearSelection();
});

function adjustLayer(direction) {
  if (!selectedId) return;
  const element = elements.find((el) => el.id === selectedId);
  if (!element) return;
  element.zIndex = Math.max(1, element.zIndex + direction);
  const dom = document.querySelector(`[data-id="${element.id}"]`);
  if (dom) updateElementDom(dom, element);
}

imageUpload.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return;
  const src = await fileToDataUrl(file);
  const img = await loadImage(src);
  createElement({ src, width: img.naturalWidth, height: img.naturalHeight });
  imageUpload.value = '';
});

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function buildExportHtml() {
  const css = generateExportCss();
  const elementsHtml = elements
    .map((el) => {
      const outerStyle = [
        `left: ${Math.round(el.x)}px`,
        `top: ${Math.round(el.y)}px`,
        `z-index: ${el.zIndex}`,
        `transform: rotate(${el.rotation}deg)`,
      ].join('; ');

      const hoverClasses = ['hover-wrapper'];
      if (el.hoverEffect !== 'none') hoverClasses.push(el.hoverEffect);

      const animClasses = ['anim-wrapper'];
      if (el.animation !== 'none') animClasses.push(el.animation);

      const imageStyle = `width: ${Math.round(el.width)}px; height: auto;`;

      return `    <div class="canvas-el" style="${outerStyle}">
      <div class="${hoverClasses.join(' ')}">
        <div class="${animClasses.join(' ')}">
          <img src="${el.src}" alt="" style="${imageStyle}" />
        </div>
      </div>
    </div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Chaotic Page</title>
  <style>
${css}
  </style>
</head>
<body>
  <div class="canvas">
${elementsHtml}
  </div>
</body>
</html>`;
}

function generateExportCss() {
  return `    body {
      margin: 0;
      background: #0a0a0a;
      min-height: 100vh;
      color: #fff;
      overflow: hidden;
    }

    .canvas {
      position: relative;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
    }

    .canvas-el {
      position: absolute;
      transform-origin: center;
    }

    .hover-wrapper,
    .anim-wrapper {
      display: inline-block;
      transform-origin: center;
    }

    .hover-wrapper {
      transition: transform 0.2s ease;
    }

    .anim-wrapper img {
      display: block;
      max-width: 100%;
      pointer-events: none;
      border-radius: 8px;
    }

    .hover-wrapper.hover-rotate:hover {
      transform: rotate(12deg);
    }

    .hover-wrapper.hover-grow:hover {
      transform: scale(1.12);
    }

    .hover-wrapper.hover-rotate-grow:hover {
      transform: rotate(14deg) scale(1.18);
    }

    @keyframes breathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.08); }
    }

    @keyframes rotate-slow {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 0.9; }
      50% { transform: scale(1.17); opacity: 1; }
    }

    .anim-wrapper.anim-breathe {
      animation: breathe 5s ease-in-out infinite;
    }

    .anim-wrapper.anim-rotate {
      animation: rotate-slow 12s linear infinite;
    }

    .anim-wrapper.anim-pulse {
      animation: pulse 4s ease-in-out infinite;
    }`;
}

exportButton.addEventListener('click', () => {
  exportOutput.value = buildExportHtml();
  if (typeof exportDialog.showModal === 'function') {
    exportDialog.showModal();
  } else {
    alert('Export dialog not supported in this browser. Copy the HTML from the textarea.');
  }
});

downloadExportButton.addEventListener('click', () => {
  const blob = new Blob([exportOutput.value], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'chaotic-page.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

exportDialog.addEventListener('close', () => {
  exportOutput.value = '';
});
