// Global variables to save user state
let estadoUsuario = {
    nombre: "",
    peso: 0,
    alturaM: 0,
    imc: 0,
    rango: "",
    alimentacion: "",
    caloriasObjetivo: 0
};

// --- PAGINATION ---
function cambiarVista(idVista) {
    const vistas = document.querySelectorAll('.vista');
    vistas.forEach(vista => vista.classList.remove('activa'));
    document.getElementById(idVista).classList.add('activa');
}

// --- STEP 1: DIAGNOSIS & SAVE ---
function analizarDiagnostico() {
    const nombre = document.getElementById('nombre').value.trim();
    const peso = parseFloat(document.getElementById('peso').value);
    const alturaCm = parseFloat(document.getElementById('altura').value);
    const tipoAlimentacion = document.querySelector('input[name="alimentacion"]:checked').value;

    if (!nombre) {
        alert("Please enter the user's name.");
        return;
    }

    if (!peso || !alturaCm || peso <= 0 || alturaCm <= 0) {
        alert("Please enter valid numeric values for weight and height.");
        return;
    }

    estadoUsuario.nombre = nombre;
    estadoUsuario.peso = peso;
    estadoUsuario.alturaM = alturaCm / 100;
    estadoUsuario.alimentacion = tipoAlimentacion;
    
    estadoUsuario.imc = (peso / (estadoUsuario.alturaM * estadoUsuario.alturaM)).toFixed(1);

    if (estadoUsuario.imc < 18.5) estadoUsuario.rango = "bajo";
    else if (estadoUsuario.imc >= 18.5 && estadoUsuario.imc < 24.9) estadoUsuario.rango = "normal";
    else estadoUsuario.rango = "alto";

    // Update Diagnosis DOM
    document.getElementById('nombre-display').innerText = estadoUsuario.nombre;
    document.getElementById('imc-val').innerText = estadoUsuario.imc;
    const statusText = document.getElementById('imc-status');
    const diagnosticoTexto = document.getElementById('diagnostico-texto');
    const propuestaTitulo = document.getElementById('propuesta-titulo');
    const propuestaTexto = document.getElementById('propuesta-texto');
    
    const caloriasMantenimiento = Math.round((peso * 24) * 1.3);

    if(estadoUsuario.rango === "bajo") {
        statusText.innerText = "Underweight";
        statusText.style.color = "var(--accent)";
        diagnosticoTexto.innerText = "Your weight is below the recommended range for your height.";
        propuestaTitulo.innerText = "Proposal: Caloric Surplus";
        propuestaTexto.innerText = "To gain mass healthily, we propose a plan to gradually increase your weight.";
        estadoUsuario.caloriasObjetivo = caloriasMantenimiento + 500;
    } else if(estadoUsuario.rango === "normal") {
        statusText.innerText = "Healthy Weight";
        statusText.style.color = "var(--success)";
        diagnosticoTexto.innerText = "Excellent! You are in an optimal weight range.";
        propuestaTitulo.innerText = "Proposal: Maintenance and Recomposition";
        propuestaTexto.innerText = "We propose a balanced plan to maintain your weight while improving muscle tone.";
        estadoUsuario.caloriasObjetivo = caloriasMantenimiento;
    } else {
        statusText.innerText = "Overweight";
        statusText.style.color = "var(--danger)";
        diagnosticoTexto.innerText = "Your BMI indicates excess body mass.";
        propuestaTitulo.innerText = "Proposal: Caloric Deficit";
        propuestaTexto.innerText = "To improve health, we propose a structured plan to lose fat without going hungry.";
        estadoUsuario.caloriasObjetivo = caloriasMantenimiento - 500;
    }

    // --- SAVE TO HISTORY ---
    guardarEnHistorialLocal();

    cambiarVista('vista-diagnostico');
}

// Logic to save record
function guardarEnHistorialLocal() {
    const nuevoRegistro = {
        id: Date.now(), 
        nombre: estadoUsuario.nombre,
        imc: estadoUsuario.imc,
        peso: estadoUsuario.peso,
        rango: estadoUsuario.rango,
        fecha: new Date().toLocaleDateString() + " - " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };

    let historial = JSON.parse(localStorage.getItem('fitplan_history_users')) || [];
    historial.unshift(nuevoRegistro); 
    localStorage.setItem('fitplan_history_users', JSON.stringify(historial));
}

// --- STEP 2: DETAILED DIET ---
function generarDietaDetallada() {
    document.getElementById('calorias-target').innerText = estadoUsuario.caloriasObjetivo;
    
    const proteina = Math.round(estadoUsuario.peso * 2); 
    const grasas = Math.round(estadoUsuario.peso * 0.8); 
    const kcalRestantes = estadoUsuario.caloriasObjetivo - ((proteina * 4) + (grasas * 9));
    const carbs = Math.round(kcalRestantes / 4);

    document.getElementById('macros-resumen').innerHTML = 
        `Daily Goal: <strong>${proteina}g</strong> Protein | <strong>${carbs}g</strong> Carbs | <strong>${grasas}g</strong> Fats`;

    let menuDiario = [];

    if (estadoUsuario.alimentacion === "omnivore") {
        menuDiario = [
            { nombre: "Breakfast", hora: "08:00 AM", items: ["3 Scrambled eggs", "2 Slices of whole wheat bread", "1 Piece of fruit"] },
            { nombre: "Snack", hora: "11:00 AM", items: ["1 Plain Greek yogurt", "Handful of almonds (30g)"] },
            { nombre: "Lunch", hora: "02:00 PM", items: ["150g Grilled chicken breast", "1 Cup of cooked rice", "Green salad with olive oil"] },
            { nombre: "Pre-workout Snack", hora: "05:00 PM", items: ["1 Protein shake or canned tuna", "1 Rice cake"] },
            { nombre: "Dinner", hora: "08:30 PM", items: ["150g White fish", "Steamed vegetables", "Half an avocado"] }
        ];
    } else if (estadoUsuario.alimentacion === "vegetarian") {
        menuDiario = [
            { nombre: "Breakfast", hora: "08:00 AM", items: ["Bowl of oatmeal with skim milk", "3 Egg whites and 1 whole egg", "Strawberries or blueberries"] },
            { nombre: "Snack", hora: "11:00 AM", items: ["Cottage cheese (150g)", "Walnuts (20g)"] },
            { nombre: "Lunch", hora: "02:00 PM", items: ["150g Grilled firm tofu", "1 Cup of lentils", "Quinoa and mixed salad"] },
            { nombre: "Pre-workout Snack", hora: "05:00 PM", items: ["Greek yogurt", "1 Banana"] },
            { nombre: "Dinner", hora: "08:30 PM", items: ["3-Egg omelette with spinach", "Sautéed mushrooms", "Whole wheat bread"] }
        ];
    } else if (estadoUsuario.alimentacion === "vegan") {
        menuDiario = [
            { nombre: "Breakfast", hora: "08:00 AM", items: ["Scrambled tofu with turmeric", "2 Slices of sourdough bread", "Half an avocado"] },
            { nombre: "Snack", hora: "11:00 AM", items: ["Plant-based protein shake", "Handful of almonds"] },
            { nombre: "Lunch", hora: "02:00 PM", items: ["150g Seitan or Tempeh", "1 Cup of black beans", "Brown rice and salad"] },
            { nombre: "Pre-workout Snack", hora: "05:00 PM", items: ["Hummus with carrot sticks", "1 Apple"] },
            { nombre: "Dinner", hora: "08:30 PM", items: ["Lentil burger", "Mashed sweet potato", "Steamed broccoli"] }
        ];
    }

    const contenedor = document.getElementById('contenedor-comidas');
    contenedor.innerHTML = ""; 

    menuDiario.forEach(comida => {
        let itemsHtml = comida.items.map(item => `<li>${item}</li>`).join("");
        const comidaCard = `
            <div class="comida-card">
                <div class="comida-header">
                    <div class="comida-titulo">${comida.nombre}</div>
                    <div class="comida-hora">${comida.hora}</div>
                </div>
                <ul class="comida-items">
                    ${itemsHtml}
                </ul>
            </div>
        `;
        contenedor.innerHTML += comidaCard;
    });

    cambiarVista('vista-dieta');
}

// --- HISTORY & SEARCH SYSTEM ---
function abrirHistorial() {
    document.getElementById('buscador-historial').value = ""; 
    renderizarHistorial(""); 
    cambiarVista('vista-historial');
}

function filtrarHistorial() {
    const textoBuscado = document.getElementById('buscador-historial').value.toLowerCase();
    renderizarHistorial(textoBuscado);
}

function renderizarHistorial(filtroNombre) {
    const contenedor = document.getElementById('contenedor-historial');
    let historial = JSON.parse(localStorage.getItem('fitplan_history_users')) || [];
    
    contenedor.innerHTML = "";

    const filtrados = historial.filter(registro => 
        registro.nombre.toLowerCase().includes(filtroNombre)
    );

    if (filtrados.length === 0) {
        contenedor.innerHTML = "<p style='color: #94a3b8; font-style: italic; text-align:center;'>No patient records found.</p>";
        return;
    }

    filtrados.forEach(reg => {
        let colorStatus = "#10b981"; // Normal
        if(reg.rango === "bajo") colorStatus = "#0ea5e9";
        if(reg.rango === "alto") colorStatus = "#ef4444";

        const card = `
            <div class="historial-card">
                <div class="historial-info">
                    <h4>${reg.nombre}</h4>
                    <span class="historial-fecha">${reg.fecha} | Weight: ${reg.peso}kg</span>
                </div>
                <div class="historial-badge" style="color: ${colorStatus}; background: ${colorStatus}1a;">
                    BMI: ${reg.imc}
                </div>
            </div>
        `;
        contenedor.innerHTML += card;
    });
}

// --- FEEDBACK SYSTEM ---
let calificacionActual = 0;

function setRating(num) {
    calificacionActual = num;
    const estrellas = document.querySelectorAll('.star-rating .star');
    estrellas.forEach((estrella, index) => {
        if (index < num) { estrella.classList.add('activa'); } 
        else { estrella.classList.remove('activa'); }
    });
}

function guardarComentario() {
    const texto = document.getElementById('texto-comentario').value.trim();
    if (calificacionActual === 0) { alert("Please select a star rating!"); return; }
    if (texto === "") { alert("Don't forget to leave a written comment."); return; }

    const nuevoComentario = { rating: calificacionActual, texto: texto, fecha: new Date().toLocaleDateString() };
    let comentariosGuardados = JSON.parse(localStorage.getItem('fitplan_comments')) || [];
    comentariosGuardados.unshift(nuevoComentario);
    localStorage.setItem('fitplan_comments', JSON.stringify(comentariosGuardados));

    document.getElementById('texto-comentario').value = "";
    setRating(0); 
    renderizarComentarios();
}

function renderizarComentarios() {
    const contenedor = document.getElementById('lista-comentarios');
    let comentariosGuardados = JSON.parse(localStorage.getItem('fitplan_comments')) || [];
    contenedor.innerHTML = "";

    if (comentariosGuardados.length === 0) {
        contenedor.innerHTML = "<p style='color: #94a3b8; font-style: italic;'>No comments yet. Be the first to review!</p>";
        return;
    }

    comentariosGuardados.forEach(com => {
        let estrellasHTML = "★".repeat(com.rating) + "☆".repeat(5 - com.rating);
        const card = `
            <div class="review-card">
                <div class="review-header">
                    <span class="review-stars">${estrellasHTML}</span>
                    <span class="review-date">${com.fecha}</span>
                </div>
                <div class="review-text">"${com.texto}"</div>
            </div>
        `;
        contenedor.innerHTML += card;
    });
}

// Execute on load
document.addEventListener('DOMContentLoaded', () => {
    renderizarComentarios();
});