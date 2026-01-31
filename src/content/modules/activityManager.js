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
 * Trouve la prochaine activité à faire
 */
export function findNextActivity() {
  const activityCards = Array.from(document.querySelectorAll(SELECTORS.ACTIVITY_CARDS));
  console.log(`[Training] Recherche activité : ${activityCards.length} cartes trouvées`);
  
  for (const card of activityCards) {
    const hasChevronRight = card.querySelector(SELECTORS.ACTIVITY_CHEVRON_RIGHT);
    const hasCheck = card.querySelector(SELECTORS.ACTIVITY_CHECK);
    const hasLock = card.querySelector(SELECTORS.ACTIVITY_LOCK);
    
    const activityName = card.querySelector('p')?.textContent || 'Sans nom';
    console.log(`[Training] Carte: ${activityName} - Chevron: ${!!hasChevronRight}, Check: ${!!hasCheck}, Lock: ${!!hasLock}`);
    
    if (hasChevronRight && !hasCheck && !hasLock) {
      console.log(`[Training] ✓ Activité trouvée: ${activityName}`);
      return card;
    }
  }
  
  console.log('[Training] ✗ Aucune activité disponible trouvée');
  return null;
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
