/**
 * GlobalExam Auto Helper - Content Script
 * Extension pour automatiser GlobalExam
 * @version 3.0 - Architecture modulaire combinée (sans imports ES6)
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  DELAYS: {
    VIEW_CORRECTION: 1000,
    SELECT_ANSWER: 400,
    AFTER_SELECT_ALL: 1000,
    BETWEEN_VIEW_CORRECTIONS: 500,
    RETRY_ON_ERROR: 3000,
    CYCLE_RETRY: 2000,
    NO_ACTION_WAIT: 3000,
    ACTIVITY_LOAD: 3000,
    FINISH_WAIT: 3000,
    ACTIVITY_LIST_CHECK: 2000
  },
  
  SELECTORS: {
    // Questions et réponses
    VIEW_CORRECTION_BTN: 'button',
    CORRECT_ANSWERS: 'label.bg-success-05, label[class*="bg-success"]',
    QUESTION_CONTAINER: '[data-testid^="exam-answer-"]',
    CHECK_ICON: 'svg[data-icon="check"]',
    SUCCESS_CLASS: '.text-success-80',
    INPUT_RADIO: 'input[type="radio"]',
    INPUT_CHECKBOX: 'input[type="checkbox"]',
    BUTTONS: 'button',
    COMPLETE_INDICATOR: '[data-testid="exercise-complete"]',
    FINISH_BUTTON: 'button.button-outline-primary-large',
    
    // Activités
    ACTIVITY_CARDS: 'button.card-hover',
    ACTIVITY_CHEVRON_RIGHT: 'svg[data-icon="chevron-right"]',
    ACTIVITY_CHECK: 'svg[data-icon="check"]',
    ACTIVITY_LOCK: 'svg[data-icon="lock"]',
    BACK_TO_LIST: 'a[href*="user-plannings"] svg[data-icon="chevron-left"]'
  },
  
  BUTTON_TEXTS: {
    VIEW_CORRECTION: ['View correction', 'correction', 'Voir la correction', 'Correction'],
    CONFIRM: ['Confirm', 'Valider', 'Submit', 'Soumettre', 'Finish', 'Terminer'],
    NEXT: ['Next', 'Suivant', 'Continue', 'Continuer'],
    SKIP: ['Skip', 'Passer'],
    FINISH: ['Finish', 'Terminer'],
    COMPLETE: ['Exercise completed', 'Exercice terminé', 'Well done', 'Congratulations'],
    BACK_TO_LIST: ['Back to the list', 'Retour à la liste'],
    REPLAY: ['Replay training session', 'Rejouer', 'Replay']
  }
};

// ============================================================================
// ÉTAT
// ============================================================================

const state = {
  isAutoRunning: false,
  isTrainingMode: false,
  settings: {
    autoCorrect: true,
    autoNext: true,
    autoViewCorrection: true,
    confirmDelay: 1,
    nextDelay: 2
  },
  stats: {
    questions: 0,
    auto: false,
    activitiesCompleted: 0
  }
};

// ============================================================================
// UTILITAIRES
// ============================================================================

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function sendStatusUpdate(message, type = 'info') {
  console.log(`[GlobalExam Auto] ${message}`);
  
  try {
    chrome.runtime.sendMessage({
      action: 'updateStatus',
      message: message,
      type: type,
      stats: state.stats
    }, () => {
      if (chrome.runtime.lastError) {
        // Le popup n'est pas ouvert, ce n'est pas grave
      }
    });
  } catch (error) {
    // Ignorer les erreurs de communication
  }
}

function secondsToMs(seconds) {
  return (seconds || 0) * 1000;
}

function elementContainsText(element, texts) {
  const elementText = element.textContent;
  return texts.some(text => elementText.includes(text));
}

function updateSettings(newSettings) {
  state.settings = {
    autoCorrect: newSettings.autoCorrect ?? state.settings.autoCorrect,
    autoNext: newSettings.autoNext ?? state.settings.autoNext,
    autoViewCorrection: newSettings.autoViewCorrection ?? state.settings.autoViewCorrection,
    confirmDelay: newSettings.confirmDelay ?? state.settings.confirmDelay,
    nextDelay: newSettings.nextDelay ?? state.settings.nextDelay
  };
}

function incrementQuestions(count = 1) {
  state.stats.questions += count;
}

function incrementActivities() {
  state.stats.activitiesCompleted++;
}

// ============================================================================
// DOM HANDLER
// ============================================================================

function clickElement(element) {
  if (!element) return false;
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  element.click();
  return true;
}

function findButton(texts, excludeChevronOnly = false) {
  const buttons = Array.from(document.querySelectorAll(CONFIG.SELECTORS.BUTTONS));
  return buttons.find(btn => {
    const hasText = elementContainsText(btn, texts);
    if (!excludeChevronOnly) return hasText;
    
    // Exclure les boutons avec uniquement un chevron (pagination)
    const hasOnlyChevron = btn.querySelector('svg[data-icon="chevron-right"]') && !btn.textContent.trim();
    return hasText && !hasOnlyChevron;
  });
}

// ============================================================================
// DÉTECTION
// ============================================================================

function isExerciseComplete() {
  const completeIndicators = [
    document.querySelector(CONFIG.SELECTORS.COMPLETE_INDICATOR),
    Array.from(document.querySelectorAll('*')).find(el => 
      elementContainsText(el, CONFIG.BUTTON_TEXTS.COMPLETE)
    )
  ];
  
  return completeIndicators.some(indicator => indicator !== null && indicator !== undefined);
}

function isFinishPage() {
  const finishBtn = document.querySelector(CONFIG.SELECTORS.FINISH_BUTTON);
  return finishBtn && elementContainsText(finishBtn, CONFIG.BUTTON_TEXTS.FINISH);
}

function isOnActivityListPage() {
  const activityCards = document.querySelectorAll(CONFIG.SELECTORS.ACTIVITY_CARDS);
  return activityCards.length > 0;
}

function isOnReplayPage() {
  // Page de résultats d'une activité déjà terminée avec bouton "Replay training session"
  const replayLink = Array.from(document.querySelectorAll('a[href*="/training/activity/start"]'));
  return replayLink.some(link => 
    CONFIG.BUTTON_TEXTS.REPLAY.some(text => link.textContent.includes(text))
  );
}

async function clickReplayButton() {
  const replayLinks = Array.from(document.querySelectorAll('a[href*="/training/activity/start"]'));
  
  for (const link of replayLinks) {
    const hasReplayText = CONFIG.BUTTON_TEXTS.REPLAY.some(text => link.textContent.includes(text));
    
    if (hasReplayText) {
      console.log('[Training] ✓ Bouton Replay trouvé, clic...');
      sendStatusUpdate('Relancement de l\'activité...', 'info');
      clickElement(link);
      await wait(CONFIG.DELAYS.ACTIVITY_LOAD);
      return true;
    }
  }
  
  console.log('[Training] ✗ Bouton Replay non trouvé');
  return false;
}

function isOnActivityCompletePage() {
  // Page affichée après la fin d'une activité avec "Back to the list"
  const allLinks = Array.from(document.querySelectorAll('a[href*="user-plannings"]'));
  console.log('[Training] isOnActivityCompletePage - Liens user-plannings:', allLinks.length);
  
  for (const link of allLinks) {
    const hasBackToListText = CONFIG.BUTTON_TEXTS.BACK_TO_LIST.some(
      text => link.textContent.includes(text)
    );
    
    if (hasBackToListText) {
      console.log('[Training] ✓ Page de fin d\'activité détectée (Back to the list présent)');
      return true;
    }
  }
  
  console.log('[Training] ✗ Page de fin d\'activité non détectée');
  return false;
}

async function clickBackToList() {
  console.log('[Training] clickBackToList - Recherche du bouton...');
  
  // Méthode 1: Chercher directement le lien avec le texte "Back to the list"
  const allLinks = Array.from(document.querySelectorAll('a[href*="user-plannings"]'));
  console.log('[Training] Liens user-plannings trouvés:', allLinks.length);
  
  for (const link of allLinks) {
    console.log('[Training] Lien texte:', link.textContent.trim());
    const hasBackText = CONFIG.BUTTON_TEXTS.BACK_TO_LIST.some(
      text => link.textContent.includes(text)
    );
    
    if (hasBackText) {
      console.log('[Training] ✓ Lien "Back to the list" trouvé !');
      sendStatusUpdate('Retour à la liste d\'activités...', 'info');
      clickElement(link);
      await wait(CONFIG.DELAYS.ACTIVITY_LOAD);
      return true;
    }
  }
  
  console.log('[Training] ✗ Aucun lien "Back to the list" trouvé');
  return false;
}

// ============================================================================
// ACTIONS SUR LES QUESTIONS
// ============================================================================

async function clickAllViewCorrections() {
  const buttons = Array.from(document.querySelectorAll(CONFIG.SELECTORS.BUTTONS));
  const viewCorrectionBtns = buttons.filter(btn => 
    elementContainsText(btn, CONFIG.BUTTON_TEXTS.VIEW_CORRECTION)
  );

  if (viewCorrectionBtns.length > 0) {
    sendStatusUpdate(`Affichage de ${viewCorrectionBtns.length} correction(s)...`, 'info');
    
    for (const btn of viewCorrectionBtns) {
      clickElement(btn);
      await wait(CONFIG.DELAYS.BETWEEN_VIEW_CORRECTIONS);
    }
    
    await wait(CONFIG.DELAYS.VIEW_CORRECTION);
    return true;
  }
  
  return false;
}

async function selectAllCorrectAnswers() {
  let answersSelected = 0;
  
  // Méthode 1: Chercher les labels avec classe success
  const correctAnswers = document.querySelectorAll(CONFIG.SELECTORS.CORRECT_ANSWERS);
  
  if (correctAnswers.length > 0) {
    sendStatusUpdate(`${correctAnswers.length} bonne(s) réponse(s) trouvée(s)`, 'info');
    
    for (const label of correctAnswers) {
      const input = label.querySelector(`${CONFIG.SELECTORS.INPUT_RADIO}, ${CONFIG.SELECTORS.INPUT_CHECKBOX}`);
      if (input && !input.checked) {
        clickElement(label);
        answersSelected++;
        await wait(CONFIG.DELAYS.SELECT_ANSWER);
      }
    }
  } else {
    // Méthode 2: Chercher dans les containers de questions
    const questionContainers = document.querySelectorAll(CONFIG.SELECTORS.QUESTION_CONTAINER);
    
    for (const container of questionContainers) {
      const hasCheckIcon = container.querySelector(CONFIG.SELECTORS.CHECK_ICON);
      const hasSuccessClass = container.classList.contains('bg-success-05') || 
                             container.querySelector(CONFIG.SELECTORS.SUCCESS_CLASS);
      
      if (hasCheckIcon || hasSuccessClass) {
        const input = container.querySelector('input');
        if (input && !input.checked) {
          clickElement(container);
          answersSelected++;
          await wait(CONFIG.DELAYS.SELECT_ANSWER);
        }
      }
    }
  }
  
  if (answersSelected > 0) {
    sendStatusUpdate(`${answersSelected} réponse(s) sélectionnée(s)`, 'success');
    incrementQuestions(answersSelected);
    return true;
  }
  
  return false;
}

async function clickConfirm() {
  const confirmBtn = findButton(CONFIG.BUTTON_TEXTS.CONFIRM);
  
  if (confirmBtn && !confirmBtn.disabled) {
    sendStatusUpdate(`Validation/Finalisation... (attente ${state.settings.confirmDelay}s)`, 'info');
    clickElement(confirmBtn);
    await wait(secondsToMs(state.settings.confirmDelay || 1));
    return true;
  }
  return false;
}

async function clickNext() {
  const nextBtn = findButton(CONFIG.BUTTON_TEXTS.NEXT, true);
  
  if (nextBtn && !nextBtn.disabled) {
    sendStatusUpdate(`Passage à la question suivante... (attente ${state.settings.nextDelay}s)`, 'info');
    clickElement(nextBtn);
    await wait(secondsToMs(state.settings.nextDelay || 2));
    return true;
  }
  return false;
}

async function clickSkip() {
  const skipBtn = findButton(CONFIG.BUTTON_TEXTS.SKIP);
  
  if (skipBtn && !skipBtn.disabled) {
    sendStatusUpdate('Bouton Skip détecté, passage...', 'info');
    clickElement(skipBtn);
    await wait(1000);
    return true;
  }
  return false;
}

async function clickFinish() {
  const finishBtn = document.querySelector(CONFIG.SELECTORS.FINISH_BUTTON);
  if (finishBtn) {
    console.log('[Training] ========== ACTIVITÉ TERMINÉE - CLIC SUR FINISH ==========');
    sendStatusUpdate('Clic sur le bouton Finish pour terminer l\'exercice...', 'info');
    clickElement(finishBtn);
    await wait(CONFIG.DELAYS.FINISH_WAIT);
    console.log('[Training] Attente après Finish terminée, préparation pour activité suivante...');
    return true;
  }
  return false;
}

// ============================================================================
// GESTION DES ACTIVITÉS
// ============================================================================

function findNextActivity() {
  const activityCards = Array.from(document.querySelectorAll(CONFIG.SELECTORS.ACTIVITY_CARDS));
  console.log(`[Training] Recherche activité : ${activityCards.length} cartes trouvées`);
  
  if (activityCards.length === 0) {
    console.log('[Training] ✗ Aucune activité trouvée');
    return null;
  }
  
  // Sélectionner une activité au hasard
  const randomIndex = Math.floor(Math.random() * activityCards.length);
  const selectedCard = activityCards[randomIndex];
  
  const activityName = selectedCard.querySelector('p')?.textContent || 'Sans nom';
  console.log(`[Training] ✓ Activité aléatoire sélectionnée (${randomIndex + 1}/${activityCards.length}): ${activityName}`);
  
  return selectedCard;
}

async function clickNextActivity() {
  const nextActivity = findNextActivity();
  
  if (nextActivity) {
    const activityName = nextActivity.querySelector('p')?.textContent || 'Activité';
    sendStatusUpdate(`Démarrage de l'activité: ${activityName}`, 'info');
    clickElement(nextActivity);
    await wait(CONFIG.DELAYS.ACTIVITY_LOAD);
    return true;
  } else {
    sendStatusUpdate('Aucune activité disponible à faire', 'warning');
    return false;
  }
}

async function moveToNextActivityAndContinue() {
  console.log('[Training] ========== moveToNextActivityAndContinue ==========');
  sendStatusUpdate('Recherche de la prochaine activité...', 'info');
  await wait(CONFIG.DELAYS.ACTIVITY_LIST_CHECK);
  
  console.log('[Training] Vérification page de fin d\'activité...');
  // Si on est sur la page de fin d'activité, cliquer sur "Back to the list"
  if (isOnActivityCompletePage()) {
    console.log('[Training] ✓ Page de fin d\'activité détectée');
    const backClicked = await clickBackToList();
    if (backClicked) {
      // Attendre le chargement de la liste puis continuer
      await wait(CONFIG.DELAYS.ACTIVITY_LOAD);
      const nextClicked = await clickNextActivity();
      if (nextClicked) {
        setTimeout(() => {
          if (!isOnActivityListPage()) {
            startAutomation(state.settings);
          }
        }, CONFIG.DELAYS.ACTIVITY_LOAD);
      } else {
        sendStatusUpdate('Toutes les activités sont terminées !', 'success');
        state.isTrainingMode = false;
      }
    }
    return;
  }
  
  if (isOnActivityListPage()) {
    const nextClicked = await clickNextActivity();
    if (nextClicked) {
      setTimeout(() => {
        if (!isOnActivityListPage()) {
          startAutomation(state.settings);
        }
      }, CONFIG.DELAYS.ACTIVITY_LOAD);
    } else {
      sendStatusUpdate('Toutes les activités sont terminées !', 'success');
      state.isTrainingMode = false;
    }
  } else {
    setTimeout(async () => {
      if (isOnActivityListPage()) {
        const nextClicked = await clickNextActivity();
        if (nextClicked) {
          setTimeout(() => {
            if (!isOnActivityListPage()) {
              startAutomation(state.settings);
            }
          }, CONFIG.DELAYS.ACTIVITY_LOAD);
        } else {
          sendStatusUpdate('Toutes les activités sont terminées !', 'success');
          state.isTrainingMode = false;
        }
      }
    }, CONFIG.DELAYS.ACTIVITY_LOAD);
  }
}

// ============================================================================
// AUTOMATISATION
// ============================================================================

async function runAutoCycle() {
  if (!state.isAutoRunning) return;

  try {
    // Vérifier si on est sur la page Replay (activité déjà terminée)
    if (isOnReplayPage()) {
      const replayClicked = await clickReplayButton();
      if (replayClicked) {
        setTimeout(() => runAutoCycle(), CONFIG.DELAYS.ACTIVITY_LOAD);
        return;
      }
    }
    
    if (isExerciseComplete()) {
      console.log('[Training] isExerciseComplete détecté');
      incrementActivities();
      sendStatusUpdate(`Exercice terminé ! (${state.stats.activitiesCompleted} activité(s) complétée(s))`, 'success');
      state.isAutoRunning = false;
      state.stats.auto = false;
      
      if (state.isTrainingMode) {
        console.log('[Training] Mode training actif, passage à l\'activité suivante...');
        await moveToNextActivityAndContinue();
      }
      return;
    }

    let actionPerformed = false;

    // Étape 1: View correction
    if (state.settings.autoViewCorrection) {
      const viewClicked = await clickAllViewCorrections();
      if (viewClicked) actionPerformed = true;
    }

    // Étape 2: Sélectionner les réponses
    if (state.settings.autoCorrect) {
      const answersFound = await selectAllCorrectAnswers();
      if (answersFound) {
        actionPerformed = true;
        await wait(CONFIG.DELAYS.AFTER_SELECT_ALL);
      }
    }

    // Étape 3: Page de fin avec Finish
    if (isFinishPage()) {
      await clickFinish();
      incrementActivities();
      sendStatusUpdate(`Exercice terminé ! (${state.stats.activitiesCompleted} activité(s) complétée(s))`, 'success');
      state.isAutoRunning = false;
      state.stats.auto = false;
      
      if (state.isTrainingMode) {
        console.log('[Training] Mode training actif après Finish, passage à l\'activité suivante...');
        await moveToNextActivityAndContinue();
      }
      return;
    }

    // Étape 4: Confirm
    const confirmed = await clickConfirm();
    if (confirmed) actionPerformed = true;

    // Étape 5: Skip
    const skipped = await clickSkip();
    if (skipped) actionPerformed = true;

    // Étape 6: Next
    if (state.settings.autoNext && actionPerformed) {
      const hasNext = await clickNext();
      if (!hasNext) {
        sendStatusUpdate('En attente du bouton Next...', 'info');
        await wait(CONFIG.DELAYS.NO_ACTION_WAIT);
      }
    } else if (!actionPerformed) {
      sendStatusUpdate('Aucune action disponible. En attente...', 'info');
      await wait(CONFIG.DELAYS.NO_ACTION_WAIT);
    }

    if (state.isAutoRunning) {
      setTimeout(() => runAutoCycle(), CONFIG.DELAYS.CYCLE_RETRY);
    }

  } catch (error) {
    console.error('Erreur dans le cycle auto:', error);
    sendStatusUpdate('Erreur détectée', 'error');
    
    if (state.isAutoRunning) {
      setTimeout(() => runAutoCycle(), CONFIG.DELAYS.RETRY_ON_ERROR);
    }
  }
}

async function handleNextQuestion() {
  sendStatusUpdate('Traitement de toutes les questions...', 'info');

  await clickAllViewCorrections();
  await selectAllCorrectAnswers();
  await clickConfirm();
  await clickNext();

  sendStatusUpdate('Questions traitées', 'success');
}

function startAutomation(settings) {
  state.isAutoRunning = true;
  state.stats.auto = true;
  updateSettings(settings);
  
  sendStatusUpdate('Automatisation démarrée', 'success');
  runAutoCycle();
}

function stopAutomation() {
  state.isAutoRunning = false;
  state.isTrainingMode = false;
  state.stats.auto = false;
  sendStatusUpdate('Automatisation arrêtée', 'info');
}

async function startTrainingMode(settings) {
  state.isTrainingMode = true;
  updateSettings(settings);
  
  sendStatusUpdate('Mode entraînement démarré', 'success');
  
  if (isOnActivityListPage()) {
    const activityClicked = await clickNextActivity();
    if (activityClicked) {
      setTimeout(() => {
        if (!isOnActivityListPage()) {
          startAutomation(settings);
        }
      }, CONFIG.DELAYS.ACTIVITY_LOAD);
    } else {
      state.isTrainingMode = false;
    }
  } else {
    startAutomation(settings);
  }
}

// ============================================================================
// API PUBLIQUE (accessible depuis panel.js)
// ============================================================================

window.startAutomation = startAutomation;
window.stopAutomation = stopAutomation;
window.startTrainingMode = startTrainingMode;
window.handleNextQuestion = handleNextQuestion;
window.isOnActivityListPage = isOnActivityListPage;
window.isOnReplayPage = isOnReplayPage;
window.clickReplayButton = clickReplayButton;
window.findNextActivity = findNextActivity;
window.globalExamState = state;

// ============================================================================
// GESTIONNAIRE DE MESSAGES
// ============================================================================

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const actions = {
    'start': () => startAutomation(request),
    'startTraining': () => startTrainingMode(request),
    'stop': () => stopAutomation(),
    'stopTraining': () => stopAutomation(),
    'nextQuestion': () => handleNextQuestion().then(() => sendResponse({ success: true })),
    'getPageType': () => {
      const isListPage = isOnActivityListPage();
      sendResponse({ 
        success: true, 
        isActivityList: isListPage,
        hasNextActivity: isListPage ? findNextActivity() !== null : false
      });
    }
  };
  
  if (actions[request.action]) {
    actions[request.action]();
    if (request.action !== 'nextQuestion' && request.action !== 'getPageType') {
      sendResponse({ success: true });
    }
  }
  
  return true;
});

// ============================================================================
// INITIALISATION
// ============================================================================

console.log('[GlobalExam Auto] Extension chargée - v3.0 Architecture optimisée');
