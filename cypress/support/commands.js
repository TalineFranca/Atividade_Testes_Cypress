// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

/// <reference types="cypress" />

// Comando personalizado para selecionar elementos pelo data-cy
Cypress.Commands.add('getByData', (selector, options = {}) => {
  const timeout = options.timeout || 15000;
  return cy.get(`[data-cy="${selector}"]`, { timeout });
});

// Comando para aguardar página carregar completamente
Cypress.Commands.add('aguardarPaginaCarregar', () => {
  cy.get('body').should('be.visible');
  cy.wait(2000); // Aguarda 2 segundos para garantir carregamento
});

// Comando personalizado para aguardar elemento carregar
Cypress.Commands.add('aguardarElemento', (seletor, timeout = 10000) => {
  cy.get(seletor, { timeout }).should('be.visible')
})

// Comando para limpar dados do navegador
Cypress.Commands.add('limparDados', () => {
  cy.clearLocalStorage()
  cy.clearCookies()
})

Cypress.Commands.add('login', (email, senha) => {
    cy.getByData("botao-login").click();
    cy.getByData('email-input').type(`${email}`);
    cy.getByData('senha-input').type(`${senha}`);
    cy.getByData('botao-enviar').click();
})

Cypress.Commands.add('transacao', (tipo, valor) => {
    cy.getByData('select-opcoes').select(`${tipo}`);
    cy.getByData('form-input').type(`${valor}`);
    cy.getByData('realiza-transacao').click();
})

Cypress.Commands.add('logout', () => {
    cy.getByData('botao-sair').click();
})

// Comando para fazer login
Cypress.Commands.add('login', (credencial, senha) => {
  cy.get('input').first().clear().type(credencial);
  cy.get('input[type="password"]').clear().type(senha);
  cy.contains('button', 'Entrar').click();
});
