/**
 * Actions sur les questions et réponses
 */

import { SELECTORS, BUTTON_TEXTS, DELAYS } from './config.js';
import { wait, sendStatusUpdate, elementContainsText, secondsToMs } from './utils.js';
import { state, incrementQuestions } from './state.js';

/**
 * Clique sur un élément avec scroll
 */
function clickElement(element) {
  if (!element) return false;
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  element.click();
  return true;
}

/**
 * Trouve un bouton correspondant à un texte
 */
function findButton(texts, excludeChevronOnly = false) {
  const buttons = Array.from(document.querySelectorAll(SELECTORS.BUTTONS));
  return buttons.find(btn => {
    const hasText = elementContainsText(btn, texts);
    if (!excludeChevronOnly) return hasText;
    
    // Exclure les boutons avec uniquement un chevron (pagination)
    const hasOnlyChevron = btn.querySelector('svg[data-icon="chevron-right"]') && !btn.textContent.trim();
    return hasText && !hasOnlyChevron;
  });
}

/**
 * Clique sur tous les boutons "View correction"
 */
export async function clickAllViewCorrections() {
  const buttons = Array.from(document.querySelectorAll(SELECTORS.BUTTONS));
  const viewCorrectionBtns = buttons.filter(btn => 
    elementContainsText(btn, BUTTON_TEXTS.VIEW_CORRECTION)
  );

  if (viewCorrectionBtns.length > 0) {
    sendStatusUpdate(`Affichage de ${viewCorrectionBtns.length} correction(s)...`, 'info');
    
    for (const btn of viewCorrectionBtns) {
      clickElement(btn);
      await wait(DELAYS.BETWEEN_VIEW_CORRECTIONS);
    }
    
    await wait(DELAYS.VIEW_CORRECTION);
    return true;
  }
  
  return false;
}

/**
 * Sélectionne toutes les bonnes réponses
 */
export async function selectAllCorrectAnswers() {
  let answersSelected = 0;
  
  // Méthode 1: Chercher les labels avec classe success
  const correctAnswers = document.querySelectorAll(SELECTORS.CORRECT_ANSWERS);
  
  if (correctAnswers.length > 0) {
    sendStatusUpdate(`${correctAnswers.length} bonne(s) réponse(s) trouvée(s)`, 'info');
    
    for (const label of correctAnswers) {
      const input = label.querySelector(`${SELECTORS.INPUT_RADIO}, ${SELECTORS.INPUT_CHECKBOX}`);
      if (input && !input.checked) {
        clickElement(label);
        answersSelected++;
        await wait(DELAYS.SELECT_ANSWER);
      }
    }
  } else {
    // Méthode 2: Chercher dans les containers de questions
    const questionContainers = document.querySelectorAll(SELECTORS.QUESTION_CONTAINER);
    
    for (const container of questionContainers) {
      const hasCheckIcon = container.querySelector(SELECTORS.CHECK_ICON);
      const hasSuccessClass = container.classList.contains('bg-success-05') || 
                             container.querySelector(SELECTORS.SUCCESS_CLASS);
      
      if (hasCheckIcon || hasSuccessClass) {
        const input = container.querySelector('input');
        if (input && !input.checked) {
          clickElement(container);
          answersSelected++;
          await wait(DELAYS.SELECT_ANSWER);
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

/**
 * Clique sur le bouton Confirm/Valider
 */
export async function clickConfirm() {
  const confirmBtn = findButton(BUTTON_TEXTS.CONFIRM);
  
  if (confirmBtn && !confirmBtn.disabled) {
    sendStatusUpdate(`Validation/Finalisation... (attente ${state.settings.confirmDelay}s)`, 'info');
    clickElement(confirmBtn);
    await wait(secondsToMs(state.settings.confirmDelay || 1));
    return true;
  }
  return false;
}

/**
 * Clique sur le bouton Next/Suivant
 */
export async function clickNext() {
  const nextBtn = findButton(BUTTON_TEXTS.NEXT, true);
  
  if (nextBtn && !nextBtn.disabled) {
    sendStatusUpdate(`Passage à la question suivante... (attente ${state.settings.nextDelay}s)`, 'info');
    clickElement(nextBtn);
    await wait(secondsToMs(state.settings.nextDelay || 2));
    return true;
  }
  return false;
}

/**
 * Clique sur le bouton Skip si présent
 */
export async function clickSkip() {
  const skipBtn = findButton(BUTTON_TEXTS.SKIP);
  
  if (skipBtn && !skipBtn.disabled) {
    sendStatusUpdate('Bouton Skip détecté, passage...', 'info');
    clickElement(skipBtn);
    await wait(1000);
    return true;
  }
  return false;
}

/**
 * Clique sur le bouton Finish
 */
export async function clickFinish() {
  const finishBtn = document.querySelector(SELECTORS.FINISH_BUTTON);
  if (finishBtn) {
    sendStatusUpdate('Clic sur le bouton Finish pour terminer l\'exercice...', 'info');
    clickElement(finishBtn);
    await wait(DELAYS.FINISH_WAIT);
    return true;
  }
  return false;
}
