/**
 * Gestion centralisée de l'état de l'extension
 */

export const state = {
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

/**
 * Met à jour les paramètres de l'automatisation
 */
export function updateSettings(newSettings) {
  state.settings = {
    autoCorrect: newSettings.autoCorrect ?? state.settings.autoCorrect,
    autoNext: newSettings.autoNext ?? state.settings.autoNext,
    autoViewCorrection: newSettings.autoViewCorrection ?? state.settings.autoViewCorrection,
    confirmDelay: newSettings.confirmDelay ?? state.settings.confirmDelay,
    nextDelay: newSettings.nextDelay ?? state.settings.nextDelay
  };
}

/**
 * Réinitialise les statistiques
 */
export function resetStats() {
  state.stats = {
    questions: 0,
    auto: false,
    activitiesCompleted: 0
  };
}

/**
 * Incrémente le compteur de questions
 */
export function incrementQuestions(count = 1) {
  state.stats.questions += count;
}

/**
 * Incrémente le compteur d'activités complétées
 */
export function incrementActivities() {
  state.stats.activitiesCompleted++;
}
