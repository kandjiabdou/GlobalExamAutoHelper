/**
 * Gestion des activités (liste d'exercices)
 */

import { SELECTORS, DELAYS } from './config.js';
import { wait, sendStatusUpdate } from './utils.js';
import { state } from './state.js';
import { isOnActivityListPage } from './detection.js';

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
 * Trouve une activité au hasard
 */
export function findNextActivity() {
  const activityCards = Array.from(document.querySelectorAll(SELECTORS.ACTIVITY_CARDS));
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

/**
 * Clique sur la prochaine activité
 */
export async function clickNextActivity() {
  const nextActivity = findNextActivity();
  
  if (nextActivity) {
    const activityName = nextActivity.querySelector('p')?.textContent || 'Activité';
    sendStatusUpdate(`Démarrage de l'activité: ${activityName}`, 'info');
    clickElement(nextActivity);
    await wait(DELAYS.ACTIVITY_LOAD);
    return true;
  } else {
    sendStatusUpdate('Aucune activité disponible à faire', 'warning');
    return false;
  }
}

/**
 * Passe à l'activité suivante après avoir terminé
 */
export async function moveToNextActivity(startAutomationCallback) {
  sendStatusUpdate('Recherche de la prochaine activité...', 'info');
  await wait(DELAYS.ACTIVITY_LIST_CHECK);
  
  if (isOnActivityListPage()) {
    const nextClicked = await clickNextActivity();
    if (nextClicked) {
      setTimeout(() => {
        if (!isOnActivityListPage()) {
          startAutomationCallback(state.settings);
        }
      }, DELAYS.ACTIVITY_LOAD);
      return true;
    } else {
      sendStatusUpdate('Toutes les activités sont terminées !', 'success');
      state.isTrainingMode = false;
      return false;
    }
  } else {
    // Pas encore sur la liste, attendre un peu plus
    setTimeout(async () => {
      if (isOnActivityListPage()) {
        const nextClicked = await clickNextActivity();
        if (nextClicked) {
          setTimeout(() => {
            if (!isOnActivityListPage()) {
              startAutomationCallback(state.settings);
            }
          }, DELAYS.ACTIVITY_LOAD);
        } else {
          sendStatusUpdate('Toutes les activités sont terminées !', 'success');
          state.isTrainingMode = false;
        }
      }
    }, DELAYS.ACTIVITY_LOAD);
    return true;
  }
}
