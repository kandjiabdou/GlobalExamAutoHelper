/**
 * GlobalExam Auto Helper - Panel UI
 * Interface flottante persistante
 */

// Création du panneau flottant
function createFloatingPanel() {
  // Vérifier si le panneau existe déjà
  if (document.getElementById('globalexam-auto-panel')) return;

  const panel = document.createElement('div');
  panel.id = 'globalexam-auto-panel';
  panel.className = 'ge-panel ge-panel-open';
  
  panel.innerHTML = `
    <div class="ge-panel-header">
      <div class="ge-panel-title">
        <span class="ge-icon">🎓</span>
        <span>GlobalExam Auto</span>
      </div>
      <div class="ge-panel-controls">
        <button id="ge-minimize" class="ge-btn-icon" title="Réduire">─</button>
        <button id="ge-close" class="ge-btn-icon" title="Fermer">✕</button>
      </div>
    </div>
    
    <div class="ge-panel-content">
      <div class="ge-control-group">
        <label class="ge-checkbox-label">
          <input type="checkbox" id="ge-autoCorrect" checked>
          <span>Auto-correction automatique</span>
        </label>
        <label class="ge-checkbox-label">
          <input type="checkbox" id="ge-autoNext" checked>
          <span>Passage automatique (Next/Confirm)</span>
        </label>
        <label class="ge-checkbox-label">
          <input type="checkbox" id="ge-autoViewCorrection" checked>
          <span>Cliquer sur "View correction"</span>
        </label>
      </div>

      <div class="ge-divider"></div>

      <div class="ge-control-group">
        <div class="ge-delay-group">
          <label>Délai validation (Confirm)</label>
          <div>
            <input type="number" id="ge-confirmDelay" min="0" max="10" step="0.5" value="1">
            <span>sec</span>
          </div>
        </div>
        <div class="ge-delay-group">
          <label>Délai question suivante</label>
          <div>
            <input type="number" id="ge-nextDelay" min="0" max="10" step="0.5" value="2">
            <span>sec</span>
          </div>
        </div>
      </div>

      <div class="ge-divider"></div>

      <button id="ge-startTraining" class="ge-btn ge-btn-success" style="display: none;">🎯 Démarrer l'entraînement</button>
      <button id="ge-startAuto" class="ge-btn ge-btn-primary">▶️ Démarrer l'automatisation</button>
      <button id="ge-stopAuto" class="ge-btn ge-btn-danger" style="display: none;">⏹️ Arrêter</button>
      <button id="ge-nextQuestion" class="ge-btn ge-btn-secondary">➡️ Question suivante</button>

      <div id="ge-status" class="ge-status"></div>
      <div id="ge-stats" class="ge-stats"></div>
    </div>
  `;

  document.body.appendChild(panel);
  
  // Rendre le panneau draggable
  makeDraggable(panel);
  
  // Attacher les événements
  attachPanelEvents();
  
  // Charger les paramètres sauvegardés
  loadPanelSettings();
}

// Rendre le panneau déplaçable
function makeDraggable(element) {
  const header = element.querySelector('.ge-panel-header');
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.ge-panel-controls')) return;
    
    isDragging = true;
    initialX = e.clientX - element.offsetLeft;
    initialY = e.clientY - element.offsetTop;
    header.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;

      element.style.left = currentX + 'px';
      element.style.top = currentY + 'px';
      element.style.right = 'auto';
      element.style.bottom = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    header.style.cursor = 'grab';
  });
}

// Attacher les événements du panneau
function attachPanelEvents() {
  const panel = document.getElementById('globalexam-auto-panel');
  
  // Bouton fermer
  document.getElementById('ge-close').addEventListener('click', () => {
    panel.style.display = 'none';
  });
  
  // Bouton réduire/agrandir
  document.getElementById('ge-minimize').addEventListener('click', () => {
    panel.classList.toggle('ge-panel-minimized');
    const btn = document.getElementById('ge-minimize');
    btn.textContent = panel.classList.contains('ge-panel-minimized') ? '□' : '─';
  });
  
  // Sauvegarder les paramètres lors des changements
  ['ge-autoCorrect', 'ge-autoNext', 'ge-autoViewCorrection'].forEach(id => {
    document.getElementById(id).addEventListener('change', savePanelSettings);
  });
  
  ['ge-confirmDelay', 'ge-nextDelay'].forEach(id => {
    document.getElementById(id).addEventListener('change', savePanelSettings);
  });
  
  // Bouton démarrer entraînement
  document.getElementById('ge-startTraining').addEventListener('click', () => {
    const settings = {
      autoCorrect: document.getElementById('ge-autoCorrect').checked,
      autoNext: document.getElementById('ge-autoNext').checked,
      autoViewCorrection: document.getElementById('ge-autoViewCorrection').checked,
      confirmDelay: parseFloat(document.getElementById('ge-confirmDelay').value) || 1,
      nextDelay: parseFloat(document.getElementById('ge-nextDelay').value) || 2
    };
    
    // Appel direct de la fonction (content.js est chargé avant panel.js)
    if (typeof startTrainingMode === 'function') {
      startTrainingMode(settings);
      showPanelStatus('Entraînement démarré', 'success');
      document.getElementById('ge-startTraining').style.display = 'none';
      document.getElementById('ge-startAuto').style.display = 'none';
      document.getElementById('ge-stopAuto').style.display = 'block';
    } else {
      showPanelStatus('Erreur: fonction non disponible', 'error');
    }
  });
  
  // Bouton démarrer
  document.getElementById('ge-startAuto').addEventListener('click', () => {
    const settings = {
      autoCorrect: document.getElementById('ge-autoCorrect').checked,
      autoNext: document.getElementById('ge-autoNext').checked,
      autoViewCorrection: document.getElementById('ge-autoViewCorrection').checked,
      confirmDelay: parseFloat(document.getElementById('ge-confirmDelay').value) || 1,
      nextDelay: parseFloat(document.getElementById('ge-nextDelay').value) || 2
    };
    
    startAutomation(settings);
    showPanelStatus('Automatisation démarrée', 'success');
    document.getElementById('ge-startAuto').style.display = 'none';
    document.getElementById('ge-startTraining').style.display = 'none';
    document.getElementById('ge-stopAuto').style.display = 'block';
  });
  
  // Bouton arrêter
  document.getElementById('ge-stopAuto').addEventListener('click', () => {
    stopAutomation();
    showPanelStatus('Automatisation arrêtée', 'info');
    document.getElementById('ge-startAuto').style.display = 'block';
    document.getElementById('ge-stopAuto').style.display = 'none';
    updatePanelButtons();
  });
  
  // Bouton question suivante
  document.getElementById('ge-nextQuestion').addEventListener('click', () => {
    if (typeof handleNextQuestion === 'function') {
      handleNextQuestion();
      showPanelStatus('Traitement de la question suivante...', 'info');
    }
  });
  
  // Mettre à jour l'affichage des boutons selon le type de page
  updatePanelButtons();
  
  // Observer les changements de page
  const observer = new MutationObserver(() => {
    updatePanelButtons();
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
}

// Sauvegarder les paramètres
function savePanelSettings() {
  chrome.storage.sync.set({
    autoCorrect: document.getElementById('ge-autoCorrect').checked,
    autoNext: document.getElementById('ge-autoNext').checked,
    autoViewCorrection: document.getElementById('ge-autoViewCorrection').checked,
    confirmDelay: parseFloat(document.getElementById('ge-confirmDelay').value) || 1,
    nextDelay: parseFloat(document.getElementById('ge-nextDelay').value) || 2
  });
}

// Charger les paramètres
function loadPanelSettings() {
  chrome.storage.sync.get(['autoCorrect', 'autoNext', 'autoViewCorrection', 'confirmDelay', 'nextDelay'], (result) => {
    if (result.autoCorrect !== undefined) document.getElementById('ge-autoCorrect').checked = result.autoCorrect;
    if (result.autoNext !== undefined) document.getElementById('ge-autoNext').checked = result.autoNext;
    if (result.autoViewCorrection !== undefined) document.getElementById('ge-autoViewCorrection').checked = result.autoViewCorrection;
    if (result.confirmDelay !== undefined) document.getElementById('ge-confirmDelay').value = result.confirmDelay;
    if (result.nextDelay !== undefined) document.getElementById('ge-nextDelay').value = result.nextDelay;
  });
}

// Afficher le statut dans le panneau
function showPanelStatus(message, type = 'info') {
  const statusDiv = document.getElementById('ge-status');
  if (!statusDiv) return;
  
  statusDiv.textContent = message;
  statusDiv.className = `ge-status ge-status-active ge-status-${type}`;
  
  setTimeout(() => {
    statusDiv.classList.remove('ge-status-active');
  }, 3000);
}

function updatePanelButtons() {
  // Appel direct des fonctions (content.js est chargé avant panel.js)
  if (typeof isOnActivityListPage === 'function' && typeof findNextActivity === 'function') {
    const isListPage = isOnActivityListPage();
    const nextActivity = isListPage ? findNextActivity() : null;
    const hasNextActivity = nextActivity !== null;
    
    const startTrainingBtn = document.getElementById('ge-startTraining');
    const startAutoBtn = document.getElementById('ge-startAuto');
    
    if (!startTrainingBtn || !startAutoBtn) return;
    
    console.log('[Panel] Page liste:', isListPage, '| Activité suivante:', hasNextActivity);
    
    if (isListPage && hasNextActivity) {
      // Sur la page de liste avec activités disponibles
      startTrainingBtn.style.display = 'block';
      startAutoBtn.style.display = 'none';
      console.log('[Panel] ✓ Affichage bouton Entraînement');
    } else {
      // Sur une activité ou aucune activité disponible
      startTrainingBtn.style.display = 'none';
      startAutoBtn.style.display = 'block';
      console.log('[Panel] ✓ Affichage bouton Automatisation');
    }
  } else {
    console.log('[Panel] ✗ Fonctions non disponibles');
  }
}

// Mettre à jour les statistiques
function updatePanelStats() {
  const statsDiv = document.getElementById('ge-stats');
  if (!statsDiv) return;
  
  const state = window.globalExamState || { stats: { questions: 0, activitiesCompleted: 0, auto: false } };
  statsDiv.textContent = `Questions: ${state.stats.questions || 0} | Activités: ${state.stats.activitiesCompleted || 0} | Auto: ${state.stats.auto ? 'ON' : 'OFF'}`;
}

// Intercepter sendStatusUpdate pour mettre à jour aussi le panneau
(function() {
  const originalSendStatusUpdate = window.sendStatusUpdate;
  if (originalSendStatusUpdate) {
    window.sendStatusUpdate = function(message, type = 'info') {
      originalSendStatusUpdate.call(this, message, type);
      showPanelStatus(message, type);
      updatePanelStats();
    };
  }
})();

// Initialiser le panneau au chargement
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(createFloatingPanel, 500);
  });
} else {
  setTimeout(createFloatingPanel, 500);
}
