/**
 * GlobalExam Auto Helper - Popup Script
 * Gestion de l'interface utilisateur
 */

// Éléments du DOM
const autoCorrectCheckbox = document.getElementById('autoCorrect');
const autoNextCheckbox = document.getElementById('autoNext');
const autoViewCorrectionCheckbox = document.getElementById('autoViewCorrection');
const confirmDelayInput = document.getElementById('confirmDelay');
const nextDelayInput = document.getElementById('nextDelay');
const startBtn = document.getElementById('startAuto');
const stopBtn = document.getElementById('stopAuto');
const nextBtn = document.getElementById('nextQuestion');
const statusDiv = document.getElementById('status');
const statsDiv = document.getElementById('stats');

/**
 * Charge les paramètres sauvegardés depuis le storage
 */
function loadSettings() {
  chrome.storage.sync.get(['autoCorrect', 'autoNext', 'autoViewCorrection', 'confirmDelay', 'nextDelay'], (result) => {
    if (result.autoCorrect !== undefined) autoCorrectCheckbox.checked = result.autoCorrect;
    if (result.autoNext !== undefined) autoNextCheckbox.checked = result.autoNext;
    if (result.autoViewCorrection !== undefined) autoViewCorrectionCheckbox.checked = result.autoViewCorrection;
    if (result.confirmDelay !== undefined) confirmDelayInput.value = result.confirmDelay;
    if (result.nextDelay !== undefined) nextDelayInput.value = result.nextDelay;
  });
}

/**
 * Sauvegarde les paramètres dans le storage
 */
function saveSettings() {
  chrome.storage.sync.set({
    autoCorrect: autoCorrectCheckbox.checked,
    autoNext: autoNextCheckbox.checked,
    autoViewCorrection: autoViewCorrectionCheckbox.checked,
    confirmDelay: parseFloat(confirmDelayInput.value) || 1,
    nextDelay: parseFloat(nextDelayInput.value) || 2
  });
}

/**
 * Affiche un message de statut
 * @param {string} message - Message à afficher
 * @param {string} type - Type de message (info, success, error)
 */
function showStatus(message, type = 'info') {
  statusDiv.textContent = message;
  statusDiv.className = `status active ${type}`;
  setTimeout(() => {
    statusDiv.classList.remove('active');
  }, 3000);
}

/**
 * Envoie un message au content script
 * @param {string} action - Action à exécuter
 * @param {Object} data - Données supplémentaires
 * @returns {Promise}
 */
async function sendMessage(action, data = {}) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.id) {
      showStatus('Aucun onglet actif trouvé', 'error');
      return null;
    }

    if (!tab.url || !tab.url.includes('exam.global-exam.com')) {
      showStatus('Veuillez ouvrir GlobalExam', 'error');
      return null;
    }

    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action, ...data });
      return response;
    } catch (error) {
      showStatus('Rechargez la page GlobalExam', 'error');
      console.error('Content script non chargé:', error);
      return null;
    }
  } catch (error) {
    console.error('Erreur:', error);
    showStatus('Erreur: ' + error.message, 'error');
    return null;
  }
}

/**
 * Gère le démarrage de l'automatisation
 */
async function handleStart() {
  const settings = {
    autoCorrect: autoCorrectCheckbox.checked,
    autoNext: autoNextCheckbox.checked,
    autoViewCorrection: autoViewCorrectionCheckbox.checked,
    confirmDelay: parseFloat(confirmDelayInput.value) || 1,
    nextDelay: parseFloat(nextDelayInput.value) || 2
  };

  const response = await sendMessage('start', settings);
  
  if (response && response.success) {
    showStatus('Automatisation démarrée', 'success');
    startBtn.style.display = 'none';
    stopBtn.style.display = 'block';
  }
}

/**
 * Gère l'arrêt de l'automatisation
 */
async function handleStop() {
  const response = await sendMessage('stop');
  
  if (response && response.success) {
    showStatus('Automatisation arrêtée', 'info');
    startBtn.style.display = 'block';
    stopBtn.style.display = 'none';
  }
}

/**
 * Gère le traitement manuel de la question suivante
 */
async function handleNextQuestion() {
  const response = await sendMessage('nextQuestion');
  
  if (response && response.success) {
    showStatus('Passage à la question suivante', 'success');
  }
}

/**
 * Écoute les mises à jour de statut du content script
 */
function setupMessageListener() {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateStatus') {
      showStatus(request.message, request.type || 'info');
      
      if (request.stats) {
        statsDiv.textContent = `Questions: ${request.stats.questions || 0} | Auto: ${request.stats.auto ? 'ON' : 'OFF'}`;
      }
    }
    return true;
  });
}

// Initialisation
loadSettings();
setupMessageListener();

// Événements des checkboxes
[autoCorrectCheckbox, autoNextCheckbox, autoViewCorrectionCheckbox].forEach(checkbox => {
  checkbox.addEventListener('change', saveSettings);
});

// Événements des inputs de délai
[confirmDelayInput, nextDelayInput].forEach(input => {
  input.addEventListener('change', saveSettings);
});

// Événements des boutons
startBtn.addEventListener('click', handleStart);
stopBtn.addEventListener('click', handleStop);
nextBtn.addEventListener('click', handleNextQuestion);
