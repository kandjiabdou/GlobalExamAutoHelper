/**
 * Logique d'automatisation principale
 */

import { DELAYS } from './config.js';
import { wait, sendStatusUpdate } from './utils.js';
import { state, updateSettings, incrementActivities } from './state.js';
import { isExerciseComplete, isFinishPage, isOnActivityListPage } from './detection.js';
import {
  clickAllViewCorrections,
  selectAllCorrectAnswers,
  clickConfirm,
  clickNext,
  clickSkip,
  clickFinish
} from './questionActions.js';
import { clickNextActivity } from './activityManager.js';

/**
 * Cycle principal d'automatisation
 * Exécute toutes les étapes automatiquement
 */
export async function runAutoCycle() {
  if (!state.isAutoRunning) return;

  try {
    if (isExerciseComplete()) {
      sendStatusUpdate('Exercice terminé !', 'success');
      state.isAutoRunning = false;
      state.stats.auto = false;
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
        await wait(DELAYS.AFTER_SELECT_ALL);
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
        await wait(DELAYS.NO_ACTION_WAIT);
      }
    } else if (!actionPerformed) {
      sendStatusUpdate('Aucune action disponible. En attente...', 'info');
      await wait(DELAYS.NO_ACTION_WAIT);
    }

    if (state.isAutoRunning) {
      setTimeout(() => runAutoCycle(), DELAYS.CYCLE_RETRY);
    }

  } catch (error) {
    console.error('Erreur dans le cycle auto:', error);
    sendStatusUpdate('Erreur détectée', 'error');
    
    if (state.isAutoRunning) {
      setTimeout(() => runAutoCycle(), DELAYS.RETRY_ON_ERROR);
    }
  }
}

/**
 * Passe à l'activité suivante et continue l'automatisation
 */
async function moveToNextActivityAndContinue() {
  sendStatusUpdate('Recherche de la prochaine activité...', 'info');
  await wait(DELAYS.ACTIVITY_LIST_CHECK);
  
  if (isOnActivityListPage()) {
    const nextClicked = await clickNextActivity();
    if (nextClicked) {
      setTimeout(() => {
        if (!isOnActivityListPage()) {
          startAutomation(state.settings);
        }
      }, DELAYS.ACTIVITY_LOAD);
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
          }, DELAYS.ACTIVITY_LOAD);
        } else {
          sendStatusUpdate('Toutes les activités sont terminées !', 'success');
          state.isTrainingMode = false;
        }
      }
    }, DELAYS.ACTIVITY_LOAD);
  }
}

/**
 * Traite manuellement toutes les questions de la page en cours
 */
export async function handleNextQuestion() {
  sendStatusUpdate('Traitement de toutes les questions...', 'info');

  await clickAllViewCorrections();
  await selectAllCorrectAnswers();
  await clickConfirm();
  await clickNext();

  sendStatusUpdate('Questions traitées', 'success');
}

/**
 * Démarre l'automatisation avec les paramètres donnés
 * @param {Object} settings - Paramètres d'automatisation
 */
export function startAutomation(settings) {
  state.isAutoRunning = true;
  state.stats.auto = true;
  updateSettings(settings);
  
  sendStatusUpdate('Automatisation démarrée', 'success');
  runAutoCycle();
}

/**
 * Arrête l'automatisation
 */
export function stopAutomation() {
  state.isAutoRunning = false;
  state.isTrainingMode = false;
  state.stats.auto = false;
  sendStatusUpdate('Automatisation arrêtée', 'info');
}

/**
 * Démarre le mode entraînement (plusieurs activités)
 */
export async function startTrainingMode(settings) {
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
      }, DELAYS.ACTIVITY_LOAD);
    } else {
      state.isTrainingMode = false;
    }
  } else {
    startAutomation(settings);
  }
}
