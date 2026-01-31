/**
 * Configuration et constantes de l'extension
 */

// Délais pour l'automatisation (en millisecondes)
export const DELAYS = {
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
};

// Sélecteurs CSS utilisés
export const SELECTORS = {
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
  ACTIVITY_LOCK: 'svg[data-icon="lock"]'
};

// Textes à rechercher dans les boutons
export const BUTTON_TEXTS = {
  VIEW_CORRECTION: ['View correction', 'correction', 'Voir la correction', 'Correction'],
  CONFIRM: ['Confirm', 'Valider', 'Submit', 'Soumettre', 'Finish', 'Terminer'],
  NEXT: ['Next', 'Suivant', 'Continue', 'Continuer'],
  SKIP: ['Skip', 'Passer'],
  FINISH: ['Finish', 'Terminer'],
  COMPLETE: ['Exercise completed', 'Exercice terminé', 'Well done', 'Congratulations']
};
