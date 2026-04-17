// Configuración de la API para Morelia
const API_TOKEN = "demo";
const CIUDAD = "morelia";

// 1. Inicializar Gráfico de Radar
const ctxRadar = document.getElementById('radarContaminacion').getContext('2d');
const radarChart = new Chart(ctxRadar, {
    type: 'radar',
    data: {
        labels: ['PM2.5', 'PM10', 'NO2', 'O3', 'CO'],
        datasets: [{
            label: 'Niveles en Morelia',
            data: [0, 0, 0, 0, 0],
            backgroundColor: 'rgba(56, 189, 248, 0.2)',
            borderColor: '#38bdf8',
            pointBackgroundColor: '#38bdf8'
        }]
    },
    options: {
        scales: { r: { grid: { color: '#334155' }, angleLines: { color: '#334155' }, pointLabels: { color: '#94a3b8' } } }
    }
});

// 2. Inicializar Gráfico de Línea (Tendencia)
const ctxLinea = document.getElementById('lineaTiempo').getContext('2d');
const lineaChart = new Chart(ctxLinea, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'AQI Histórico',
            data: [],
            borderColor: '#4ade80',
            tension: 0.3,
            fill: false
        }]
    },
    options: { scales: { y: { grid: { color: '#334155' } }, x: { display: false } } }
});

// 3. Función para obtener datos reales
async function fetchMoreliaData() {
    try {
        const res = await fetch(`https://api.waqi.info/feed/${CIUDAD}/?token=${API_TOKEN}`);
        const json = await res.json();

        if (json.status === "ok") {
            const d = json.data;

            // Actualizar Textos
            document.getElementById('aqi-val').innerText = d.aqi;
            document.getElementById('hum-val').innerText = (d.iaqi.h?.v || 0) + "%";
            document.getElementById('hum-bar').style.width = (d.iaqi.h?.v || 0) + "%";
            document.getElementById('fecha-actual').innerText = new Date().toLocaleString();

            // Actualizar Radar
            radarChart.data.datasets[0].data = [
                d.iaqi.pm25?.v || 0,
                d.iaqi.pm10?.v || 0,
                d.iaqi.no2?.v || 0,
                d.iaqi.o3?.v || 0,
                d.iaqi.co?.v || 0
            ];
            radarChart.update();

            // Actualizar Línea de Tiempo
            const hora = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (lineaChart.data.labels.length > 8) {
                lineaChart.data.labels.shift();
                lineaChart.data.datasets[0].data.shift();
            }
            lineaChart.data.labels.push(hora);
            lineaChart.data.datasets[0].data.push(d.aqi);
            lineaChart.update();

            // Lógica de Alerta
            const badge = document.getElementById('status-badge');
            if (d.aqi > 100) {
                badge.innerText = "ALERTA AMBIENTAL";
                badge.style.background = "#ef4444";
            } else {
                badge.innerText = "CALIDAD ÓPTIMA";
                badge.style.background = "#4ade80";
            }
        }
    } catch (err) {
        console.error("Error en la conexión:", err);
        document.getElementById('aqi-desc').innerText = "Error al conectar con la estación.";
    }
}

// Ejecutar al cargar y cada 5 minutos
fetchMoreliaData();
setInterval(fetchMoreliaData, 300000);
