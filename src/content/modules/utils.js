/**
 * Fonctions utilitaires
 */

import { state } from './state.js';

/**
 * Attend un délai en millisecondes
 * @param {number} ms - Délai en millisecondes
 * @returns {Promise}
 */
export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Envoie un message de mise à jour au popup
 * @param {string} message - Message à afficher
 * @param {string} type - Type de message (info, success, error)
 */
export function sendStatusUpdate(message, type = 'info') {
  console.log(`[GlobalExam Auto] ${message}`);
  
  try {
    chrome.runtime.sendMessage({
      action: 'updateStatus',
      message: message,
      type: type,
      stats: state.stats
    }, (response) => {
      if (chrome.runtime.lastError) {
        // Le popup n'est pas ouvert, ce n'est pas grave
      }
    });
  } catch (error) {
    // Ignorer les erreurs de communication
  }
}

/**
 * Convertit les secondes en millisecondes
 * @param {number} seconds - Temps en secondes
 * @returns {number} - Temps en millisecondes
 */
export function secondsToMs(seconds) {
  return (seconds || 0) * 1000;
}

/**
 * Vérifie si un élément contient un des textes donnés
 * @param {Element} element - Élément à vérifier
 * @param {Array<string>} texts - Liste de textes à chercher
 * @returns {boolean}
 */
export function elementContainsText(element, texts) {
  const elementText = element.textContent;
  return texts.some(text => elementText.includes(text));
}
