// Game state
const gameState = {
    currentScenario: null,
    currentMatrix: null,
    nextNumber: 1,
    timeLeft: 25,
    timerInterval: null,
    isPlaying: false,
    matrices: [],
    selectedMatrixIndex: null
};

// Results storage
const results = {
    scenario1: [],
    scenario2: [],
    scenario3: []
};

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Generate number array
function generateNumbers(start, end) {
    const numbers = [];
    for (let i = start; i <= end; i++) {
        numbers.push(i);
    }
    return shuffleArray(numbers);
}

// Create matrix HTML
function createMatrix(containerId, numbers, clickable = false) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    numbers.forEach(num => {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell';
        cell.textContent = num;
        cell.dataset.number = num;
        
        if (clickable) {
            cell.onclick = () => handleCellClick(num, cell);
        } else {
            cell.classList.add('disabled');
        }
        
        container.appendChild(cell);
    });
}

// Handle cell click
function handleCellClick(number, cell) {
    if (!gameState.isPlaying || cell.classList.contains('correct') || cell.classList.contains('incorrect')) {
        return;
    }
    
    if (number === gameState.nextNumber) {
        cell.classList.add('correct');
        gameState.nextNumber++;
        updateNextNumber();
        
        // Check if completed
        const scenario = gameState.currentScenario;
        let totalNumbers;
        if (scenario === 1) totalNumbers = 100;
        else if (scenario === 2) totalNumbers = 50;
        else totalNumbers = 25;
        
        if (gameState.nextNumber > (scenario === 1 ? 100 : 
                                     scenario === 2 ? (gameState.selectedMatrixIndex === 0 ? 50 : 100) :
                                     [25, 50, 75, 100][gameState.selectedMatrixIndex])) {
            endGame(true);
        }
    } else {
        cell.classList.add('incorrect');
        setTimeout(() => {
            cell.classList.remove('incorrect');
        }, 500);
    }
}

// Update next number display
function updateNextNumber() {
    const scenario = gameState.currentScenario;
    const display = document.getElementById(`next-number-${scenario}`);
    if (display) {
        display.textContent = gameState.nextNumber;
    }
}

// Start timer
function startTimer(scenario) {
    gameState.timeLeft = 25;
    const timerElement = document.getElementById(`timer-${scenario}`);
    
    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        timerElement.textContent = gameState.timeLeft;
        
        if (gameState.timeLeft <= 5) {
            timerElement.classList.add('warning');
        }
        
        if (gameState.timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);
}

// Stop timer
function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

// End game
function endGame(success) {
    gameState.isPlaying = false;
    stopTimer();
    
    // Disable all cells
    const scenario = gameState.currentScenario;
    const matrixId = scenario === 1 ? 'matrix-1' : 
                     scenario === 2 ? 'matrix-2' : 'matrix-3';
    const cells = document.querySelectorAll(`#${matrixId} .matrix-cell`);
    cells.forEach(cell => cell.classList.add('disabled'));
    
    // Record result
    const resultKey = `scenario${scenario}`;
    results[resultKey].push({
        success: success,
        timestamp: new Date().toISOString()
    });
    
    // Show result modal
    showResultModal(success);
}

// Show result modal
function showResultModal(success) {
    const modal = document.getElementById('result-modal');
    const content = document.getElementById('result-content');
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    
    if (success) {
        content.className = 'result-content success';
        title.textContent = 'Parabéns!';
        message.textContent = 'Você conseguiu ordenar todos os números no tempo!';
    } else {
        content.className = 'result-content failure';
        title.textContent = 'Tempo Esgotado!';
        message.textContent = 'Não foi desta vez, mas você pode tentar novamente!';
    }
    
    modal.classList.add('active');
}

// Close result modal
function closeResultModal() {
    const modal = document.getElementById('result-modal');
    modal.classList.remove('active');
}

// Navigate to screen
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Select scenario
function selectScenario(scenario) {
    gameState.currentScenario = scenario;
    
    if (scenario === 1) {
        const numbers = generateNumbers(1, 100);
        createMatrix('matrix-1', numbers, true);
        gameState.nextNumber = 1;
        updateNextNumber();
        showScreen('scenario1-screen');
        gameState.isPlaying = true;
        startTimer(1);
    } else if (scenario === 2) {
        // Create preview matrices
        const matrix1 = generateNumbers(1, 50);
        const matrix2 = generateNumbers(51, 100);
        gameState.matrices = [matrix1, matrix2];
        createMatrix('matrix-2a-preview', matrix1, false);
        createMatrix('matrix-2b-preview', matrix2, false);
        document.getElementById('scenario2-preview').style.display = 'flex';
        document.getElementById('scenario2-game').style.display = 'none';
        showScreen('scenario2-screen');
    } else if (scenario === 3) {
        // Create preview matrices
        const matrix1 = generateNumbers(1, 25);
        const matrix2 = generateNumbers(26, 50);
        const matrix3 = generateNumbers(51, 75);
        const matrix4 = generateNumbers(76, 100);
        gameState.matrices = [matrix1, matrix2, matrix3, matrix4];
        createMatrix('matrix-3a-preview', matrix1, false);
        createMatrix('matrix-3b-preview', matrix2, false);
        createMatrix('matrix-3c-preview', matrix3, false);
        createMatrix('matrix-3d-preview', matrix4, false);
        document.getElementById('scenario3-preview').style.display = 'block';
        document.getElementById('scenario3-game').style.display = 'none';
        showScreen('scenario3-screen');
    }
}

// Start scenario 2 with selected matrix
function startScenario2(matrixIndex) {
    gameState.selectedMatrixIndex = matrixIndex;
    const selectedMatrix = gameState.matrices[matrixIndex];
    const range = matrixIndex === 0 ? '1-50' : '51-100';
    const startNum = matrixIndex === 0 ? 1 : 51;
    
    createMatrix('matrix-2', selectedMatrix, true);
    document.getElementById('matrix-2-label').textContent = `Números ${range}`;
    gameState.nextNumber = startNum;
    updateNextNumber();
    
    document.getElementById('scenario2-preview').style.display = 'none';
    document.getElementById('scenario2-game').style.display = 'block';
    
    gameState.isPlaying = true;
    startTimer(2);
}

// Start scenario 3 with selected matrix
function startScenario3(matrixIndex) {
    gameState.selectedMatrixIndex = matrixIndex;
    const selectedMatrix = gameState.matrices[matrixIndex];
    const ranges = ['1-25', '26-50', '51-75', '76-100'];
    const startNums = [1, 26, 51, 76];
    
    createMatrix('matrix-3', selectedMatrix, true);
    document.getElementById('matrix-3-label').textContent = `Números ${ranges[matrixIndex]}`;
    gameState.nextNumber = startNums[matrixIndex];
    updateNextNumber();
    
    document.getElementById('scenario3-preview').style.display = 'none';
    document.getElementById('scenario3-game').style.display = 'block';
    
    gameState.isPlaying = true;
    startTimer(3);
}

// Return to welcome
function returnToWelcome() {
    stopTimer();
    gameState.isPlaying = false;
    gameState.currentScenario = null;
    showScreen('welcome-screen');
}

// Show admin panel
function showAdminPanel() {
    const content = document.getElementById('admin-content');
    
    let html = '';
    
    // Process each scenario
    for (let i = 1; i <= 3; i++) {
        const scenarioKey = `scenario${i}`;
        const scenarioResults = results[scenarioKey];
        const total = scenarioResults.length;
        const success = scenarioResults.filter(r => r.success).length;
        const failure = total - success;
        const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : 0;
        const failureRate = total > 0 ? ((failure / total) * 100).toFixed(1) : 0;
        
        html += `
            <div class="scenario-stats">
                <h3>Cenário ${i}</h3>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-label">Total de Participantes</div>
                        <div class="stat-value">${total}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Acertaram</div>
                        <div class="stat-value" style="color: var(--color-success);">${success}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Erraram</div>
                        <div class="stat-value" style="color: var(--color-error);">${failure}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Taxa de Acerto</div>
                        <div class="stat-value">${successRate}%</div>
                    </div>
                </div>
                ${total > 0 ? `
                    <div class="chart-container">
                        <canvas id="chart-scenario${i}"></canvas>
                    </div>
                ` : '<div class="no-data">Nenhum dado disponível ainda</div>'}
            </div>
        `;
    }
    
    if (!results.scenario1.length && !results.scenario2.length && !results.scenario3.length) {
        html = '<div class="no-data">Nenhum resultado registrado ainda. Realize algumas tentativas primeiro!</div>';
    }
    
    content.innerHTML = html;
    showScreen('admin-screen');
    
    // Create charts after DOM update
    setTimeout(() => {
        for (let i = 1; i <= 3; i++) {
            const scenarioKey = `scenario${i}`;
            const scenarioResults = results[scenarioKey];
            if (scenarioResults.length > 0) {
                createChart(i, scenarioResults);
            }
        }
    }, 100);
}

// Create chart for scenario
function createChart(scenarioNum, scenarioResults) {
    const canvas = document.getElementById(`chart-scenario${scenarioNum}`);
    if (!canvas) return;
    
    const success = scenarioResults.filter(r => r.success).length;
    const failure = scenarioResults.length - success;
    
    new Chart(canvas, {
        type: 'pie',
        data: {
            labels: ['Acertaram', 'Erraram'],
            datasets: [{
                data: [success, failure],
                backgroundColor: [
                    '#32B8C6',
                    '#FF5459'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 14,
                            family: 'FKGroteskNeue, Inter, sans-serif'
                        },
                        padding: 20,
                        color: getComputedStyle(document.documentElement)
                            .getPropertyValue('--color-text').trim()
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Clear all results
function clearResults() {
    if (confirm('Tem certeza que deseja limpar todos os resultados? Esta ação não pode ser desfeita.')) {
        results.scenario1 = [];
        results.scenario2 = [];
        results.scenario3 = [];
        showAdminPanel();
    }
}

// Initialize app
function init() {
    showScreen('welcome-screen');
}

// Start app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}