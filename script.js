document.body.style.cursor = "url('girasol.png') 16 16, auto";

// Touch device optimization: Hide custom cursor on touch
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  document.body.style.cursor = 'auto';
}

const starsCanvas = document.getElementById('starsCanvas');
const starsCtx = starsCanvas.getContext('2d');

starsCanvas.width = window.innerWidth;
starsCanvas.height = window.innerHeight;

// Dynamic star count: Fewer on mobile for performance
const isMobile = window.innerWidth <= 768;
const starCount = isMobile ? 100 : 200;

const stars = [];
for (let i = 0; i < starCount; i++) {
  stars.push({
    x: Math.random() * starsCanvas.width,
    y: Math.random() * starsCanvas.height,
    radius: Math.random() * 1.5 + 0.5,
    speed: Math.random() * 2 + 1,
    opacity: Math.random() * 0.5 + 0.5
  });
}

function animateStars() {
  starsCtx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
  
  starsCtx.fillStyle = 'black';
  starsCtx.fillRect(0, 0, starsCanvas.width, starsCanvas.height);
  
  stars.forEach(star => {
    starsCtx.beginPath();
    starsCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    starsCtx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
    starsCtx.fill();
    
    star.y += star.speed;
    
    if (star.y > starsCanvas.height) {
      star.y = 0;
      star.x = Math.random() * starsCanvas.width;
    }
  });
  
  requestAnimationFrame(animateStars);
}

animateStars();

const resizeHandler = () => {
  starsCanvas.width = window.innerWidth;
  starsCanvas.height = window.innerHeight;
  // Regenerate stars on resize
  stars.forEach(star => {
    star.x = Math.random() * starsCanvas.width;
  });
  // Update firework canvas too
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Actualizar para la abejita si ya está inicializada
  if (typeof updateBeePosition === 'function') {
    updateBeePosition();
  }
};

window.addEventListener('resize', resizeHandler);
window.addEventListener('orientationchange', () => {
  setTimeout(resizeHandler, 100); // Delay for orientation change
});

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let fireworks = [];

class Firework {
  constructor(x, y, colors) {
    this.x = x;
    this.y = y;
    this.colors = colors;
    this.particles = [];
    this.createParticles();
  }

  createParticles() {
    // Fewer particles on mobile
    const particleCount = isMobile ? 30 : 50;
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const speed = Math.random() * 4 + 2;
      this.particles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: this.colors[Math.floor(Math.random() * this.colors.length)]
      });
    }
  }

  update() {
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.02;
    });
    this.particles = this.particles.filter(p => p.alpha > 0);
  }

  draw() {
    this.particles.forEach(p => {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  fireworks.forEach((fw, i) => {
    fw.update();
    fw.draw();
    if (fw.particles.length === 0) {
      fireworks.splice(i, 1);
    }
  });

  requestAnimationFrame(animate);
}

function launchFirework() {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height * 0.6;
  const colors = ["yellow", "gold", "orange", "white"];
  fireworks.push(new Firework(x, y, colors));
}

// Dynamic interval: Slower on mobile
const fireworkInterval = isMobile ? 1200 : 800;
setInterval(launchFirework, fireworkInterval);

animate();

// ========== ANIMACIÓN DE LA ABEJITA SOBRE EL RAMO (USANDO getBoundingClientRect) ==========
const container = document.querySelector('.container');
const ramo = document.querySelector('.ramo');
const abejita = document.querySelector('.abejita');
const beeImg = document.getElementById('beeImg');
const ramoImg = ramo ? ramo.querySelector('img') : null;

let posicionX = 0; // Posición relativa dentro del rango del ramo (0 = izquierda del ramo)
let direccion = 1; // 1 = derecha, -1 = izquierda
const velocidad = isMobile ? 0.8 : 1.2; // 🔧 MÁS LENTA: Vuelo pausado y natural
let rangoRamo = { left: 0, top: 0, width: 0, height: 0 }; // Posición y tamaño del ramo en pantalla
let animacionIniciada = false;

function actualizarRangoRamo() {
  if (!ramo) {
    console.error('Ramo no encontrado');
    return false;
  }
  
  const rect = ramo.getBoundingClientRect();
  rangoRamo = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height
  };
  
  const anchoAbeja = abejita.offsetWidth || 90; // Actualizado fallback a 90px para coincidir con CSS base
  const anchoDisponible = rangoRamo.width - anchoAbeja;
  
  console.log(`Rango del ramo actualizado: left=${rangoRamo.left}px, width=${rangoRamo.width}px, disponible=${anchoDisponible}px`); // Debug
  
  return anchoDisponible > 0;
}

function updateBeePosition() {
  if (!actualizarRangoRamo()) return;
  
  const anchoAbeja = abejita.offsetWidth || 90; // Actualizado fallback
  const anchoDisponible = rangoRamo.width - anchoAbeja;
  
  // Ajusta posición X relativa si se sale de límites
  if (posicionX > anchoDisponible) {
    posicionX = anchoDisponible;
    direccion = -1;
    abejita.classList.add('invertida');
  } else if (posicionX < 0) {
    posicionX = 0;
    direccion = 1;
    abejita.classList.remove('invertida');
  }
  
  // Posición absoluta en pantalla: left del ramo + posición relativa, 
  // centrado vertical pero subido un poco (tercio superior del ramo)
  const leftAbsoluto = rangoRamo.left + posicionX;
  const topAbsoluto = rangoRamo.top + (rangoRamo.height * 0.3) - (abejita.offsetHeight / 2); // 🔧 SUBIDA: 30% desde arriba
  
  abejita.style.left = leftAbsoluto + 'px';
  abejita.style.top = topAbsoluto + 'px';
  
  console.log(`Posición abejita: left=${leftAbsoluto}px, top=${topAbsoluto}px, X relativa=${posicionX}px`); // Debug
}

function animarAbeja() {
  if (!animacionIniciada || rangoRamo.width <= 0) return;
  
  const anchoAbeja = abejita.offsetWidth || 90; // Actualizado fallback
  const anchoDisponible = rangoRamo.width - anchoAbeja;
  
  posicionX += velocidad * direccion;
  
  // Llega al borde derecho del ramo: invierte
  if (posicionX >= anchoDisponible) {
    posicionX = anchoDisponible;
    direccion = -1;
    abejita.classList.add('invertida');
  }
  // Llega al borde izquierdo del ramo: invierte
  else if (posicionX <= 0) {
    posicionX = 0;
    direccion = 1;
    abejita.classList.remove('invertida');
  }
  
  // Actualiza posición absoluta cada frame (por si el ramo se mueve con animaciones)
  // 🔧 Mismo ajuste de top para mantenerla arriba
  const leftAbsoluto = rangoRamo.left + posicionX;
  const topAbsoluto = rangoRamo.top + (rangoRamo.height * 0.3) - (abejita.offsetHeight / 2);
  
  abejita.style.left = leftAbsoluto + 'px';
  abejita.style.top = topAbsoluto + 'px';
  
  requestAnimationFrame(animarAbeja);
}

// Función para esperar carga de imágenes y luego inicializar
function inicializarAbeja() {
  if (!ramo || !abejita || !beeImg) {
    console.error('Elementos o imágenes no encontrados');
    return;
  }
  
  let intentos = 0;
  const maxIntentos = 50; // ~5 segundos
  
  function intentarInicializar() {
    intentos++;
    
    if (actualizarRangoRamo()) {
      updateBeePosition();
      animacionIniciada = true;
      animarAbeja();
      console.log('🐝 Abeja volando sobre el ramo!'); // Debug éxito
      return;
    }
    
    if (intentos < maxIntentos) {
      console.log(`Esperando carga... Intento ${intentos}`); // Debug
      setTimeout(intentarInicializar, 100);
    } else {
      console.error('No se pudo inicializar: rango del ramo inválido. Verifica imágenes y CSS.');
    }
  }
  
  // Espera a que la imagen del ramo y abejita carguen
  let imagenesCargadas = 0;
  const totalImagenes = ramoImg ? 2 : 1; // Si no hay ramoImg, solo abejita
  
  function imagenCargada() {
    imagenesCargadas++;
    if (imagenesCargadas === totalImagenes) {
      setTimeout(intentarInicializar, 200);
    }
  }
  
  if (ramoImg) {
    if (ramoImg.complete) {
      imagenCargada();
    } else {
      ramoImg.onload = imagenCargada;
      ramoImg.onerror = () => console.error('Error cargando ramo.png');
    }
  } else {
    imagenCargada(); // Si no hay ramoImg, procede
  }
  
  if (beeImg.complete) {
    imagenCargada();
  } else {
    beeImg.onload = imagenCargada;
    beeImg.onerror = () => console.error('Error cargando abejita.png');
  }
  
  // Si ya están cargadas, inicia inmediatamente
  if ((ramoImg ? ramoImg.complete : true) && beeImg.complete) {
    setTimeout(intentarInicializar, 200);
  }
}

// Inicia cuando el DOM está listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarAbeja);
} else {
  inicializarAbeja();
}

// Exporta para resize
window.updateBeePosition = updateBeePosition;