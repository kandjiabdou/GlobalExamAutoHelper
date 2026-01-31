/**
 * Gestion des interactions de base avec le DOM
 * Fonctions utilitaires pour manipuler le DOM
 */

import { SELECTORS, BUTTON_TEXTS } from './config.js';
import { elementContainsText } from './utils.js';

/**
 * Clique sur un élément et le fait défiler dans la vue
 * @param {Element} element - Élément à cliquer
 * @returns {boolean} - True si le clic a réussi
 */
export function clickElement(element) {
  if (!element) return false;
  
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  element.click();
  return true;
}

/**
 * Trouve un bouton correspondant à un texte
 * @param {Array<string>} texts - Textes à chercher
 * @param {boolean} excludeChevronOnly - Exclure les boutons avec uniquement chevron
 * @returns {Element|undefined} - Bouton trouvé ou undefined
 */
export function findButton(texts, excludeChevronOnly = false) {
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
 * Trouve tous les boutons correspondant à un texte
 * @param {Array<string>} texts - Textes à chercher
 * @returns {Array<Element>} - Boutons trouvés
 */
export function findButtons(texts) {
  const buttons = Array.from(document.querySelectorAll(SELECTORS.BUTTONS));
  return buttons.filter(btn => elementContainsText(btn, texts));
}
