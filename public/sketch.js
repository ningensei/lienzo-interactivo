// --- 1. Configuración ---
let currentMode = 'draw';
let currentBrush = 'normal';
const myColor = `#${Math.floor(Math.random()*16777215).toString(16)}`;

// --- 2. Lógica del Lienzo (p5.js) ---
async function setup() {
  createCanvas(800, 600);
  background(250);
  
  // Listeners para los botones (sin cambios)
  document.getElementById('draw-btn').addEventListener('click', () => switchMode('draw'));
  document.getElementById('text-btn').addEventListener('click', () => switchMode('text'));
  document.getElementById('normal-brush-btn').addEventListener('click', () => switchBrush('normal'));
  document.getElementById('spray-brush-btn').addEventListener('click', () => switchBrush('spray'));
  document.getElementById('ribbon-brush-btn').addEventListener('click', () => switchBrush('ribbon'));

  // Al cargar, pide todo el historial al servidor
  try {
    const response = await fetch('/api/actions');
    const history = await response.json();
    console.log('Recibiendo historial...');
    history.forEach(data => drawAction(data));
  } catch (error) {
    console.error('Error al cargar el historial:', error);
  }
}

// --- 3. Enviar Acciones al Servidor ---

function mousePressed() {
  if (currentMode === 'text' && mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    const wordInput = document.getElementById('word-input');
    const word = wordInput.value.trim();
    if (word) {
      const data = {
        type: 'text',
        word: word,
        x: mouseX,
        y: mouseY,
        color: myColor
      };
      // Dibuja localmente para feedback inmediato
      drawAction(data);
      // Envía la nueva acción al servidor para que la guarde
      saveAction(data);
      wordInput.value = '';
    }
  }
}

function mouseDragged() {
  if (currentMode === 'draw') {
    const data = {
      type: 'stroke',
      brush: currentBrush,
      x1: pmouseX,
      y1: pmouseY,
      x2: mouseX,
      y2: mouseY,
      color: myColor
    };
    // Dibuja localmente para feedback inmediato
    drawAction(data);
    // Envía la nueva acción al servidor para que la guarde
    saveAction(data);
  }
}

// Función para enviar una acción a la API
function saveAction(data) {
  fetch('/api/actions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  .catch(error => {
    console.error('Error al guardar la acción:', error);
  });
}

// --- 4. Función Central de Dibujo (sin cambios) ---
function drawAction(data) {
  if (data.type === 'stroke') {
    stroke(data.color);
    switch (data.brush) {
      case 'normal':
        strokeWeight(6);
        line(data.x1, data.y1, data.x2, data.y2);
        break;
      case 'spray':
        strokeWeight(1);
        for (let i = 0; i < 20; i++) {
          const offsetX = random(-15, 15);
          const offsetY = random(-15, 15);
          point(data.x2 + offsetX, data.y2 + offsetY);
        }
        break;
      case 'ribbon':
        const distance = dist(data.x1, data.y1, data.x2, data.y2);
        const thickness = map(distance, 0, 100, 20, 2);
        strokeWeight(thickness);
        line(data.x1, data.y1, data.x2, data.y2);
        break;
    }
  } else if (data.type === 'text') {
    fill(data.color);
    noStroke();
    textSize(32);
    textAlign(CENTER, CENTER);
    text(data.word, data.x, data.y);
  }
}

// --- 5. Funciones Auxiliares (sin cambios) ---
function switchMode(mode) {
  currentMode = mode;
  const drawBtn = document.getElementById('draw-btn');
  const textBtn = document.getElementById('text-btn');
  const wordInput = document.getElementById('word-input');
  const brushControls = document.getElementById('brush-controls');
  if (mode === 'draw') {
    drawBtn.classList.add('active');
    textBtn.classList.remove('active');
    wordInput.style.display = 'none';
    brushControls.style.display = 'flex';
  } else {
    textBtn.classList.add('active');
    drawBtn.classList.remove('active');
    wordInput.style.display = 'block';
    brushControls.style.display = 'none';
  }
}

function switchBrush(brush) {
  currentBrush = brush;
  document.querySelectorAll('#brush-controls .btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`${brush}-brush-btn`).classList.add('active');
}
