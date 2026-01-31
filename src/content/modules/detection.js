/**
 * Détection d'état de la page et de l'exercice
 */

import { SELECTORS, BUTTON_TEXTS } from './config.js';
import { elementContainsText } from './utils.js';

/**
 * Vérifie si l'exercice est terminé
 */
export function isExerciseComplete() {
  const completeIndicators = [
    document.querySelector(SELECTORS.COMPLETE_INDICATOR),
    Array.from(document.querySelectorAll('*')).find(el => 
      elementContainsText(el, BUTTON_TEXTS.COMPLETE)
    )
  ];
  
  return completeIndicators.some(indicator => indicator !== null && indicator !== undefined);
}

/**
 * Vérifie si c'est la page de fin avec bouton Finish
 */
export function isFinishPage() {
  const finishBtn = document.querySelector(SELECTORS.FINISH_BUTTON);
  return finishBtn && elementContainsText(finishBtn, BUTTON_TEXTS.FINISH);
}

/**
 * Vérifie si on est sur la page de liste d'activités
 */
export function isOnActivityListPage() {
  const activityCards = document.querySelectorAll(SELECTORS.ACTIVITY_CARDS);
  return activityCards.length > 0;
}

/**
 * Vérifie s'il y a un bouton Finish visible
 */
export function hasFinishButton() {
  const buttons = Array.from(document.querySelectorAll(SELECTORS.BUTTONS));
  return buttons.some(btn => elementContainsText(btn, BUTTON_TEXTS.FINISH));
}
