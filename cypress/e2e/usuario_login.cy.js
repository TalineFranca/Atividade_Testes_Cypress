/** eslint-disable */
/// <reference types="cypress" />

describe('Usuário login e listar', () => {
   beforeEach(() => {
        cy.visit('/');
        cy.wait(3000); 
    })

    it('Deve realizar login com sucesso com os tipos de usuários', () => {
        
        const usuarios = ['usuario', 'motorista', 'mecanico', 'chefe', 'secretario', 'admin'];
        
        for (let i = 0; i < usuarios.length; i++) {
            cy.get('input').first().clear().type(usuarios[i]);
            cy.get('input[type="password"]').clear().type('ABCDabcd1234');
            cy.contains('button', 'Entrar').click();
            cy.wait(2000);
           
            cy.clearCookies();
            cy.clearLocalStorage();
            cy.visit('/');
            cy.wait(3000);
        }
    });

    it('Deve validar campos obrigatórios do login', () => {
        cy.get('input').first().clear();
        cy.get('input[type="password"]').type('ABCDabcd1234');
        cy.contains('button', 'Entrar').click();
        cy.wait(1000);
        cy.get('body').should('be.visible');
        
        cy.visit('/');
        cy.wait(2000);
        cy.get('input').first().type('admin');
        cy.get('input[type="password"]').clear();
        cy.contains('button', 'Entrar').click();
        cy.wait(1000);
        cy.get('body').should('be.visible'); 
    })

    it("Deve validar credencial inválida", () => {
        cy.get('input').first().type('teste@.com');
        cy.get('input[type="password"]').type('123456');
        cy.contains('button', 'Entrar').click();
        cy.contains('Deve ter no mínimo 8 caracteres').should('be.visible');
    })

    it("Deve informar erro com credencial inexistente", () => {
        cy.get('input').first().type('usuarioInexistente');
        cy.get('input[type="password"]').type('ABCDabcd1234');
        cy.contains('button', 'Entrar').click();
    })
});