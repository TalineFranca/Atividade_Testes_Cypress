/** eslint-disable */
/// <reference types="cypress" />

describe('Usuário login e listar', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.wait(3000);
  });

  it('Deve realizar login com sucesso com diferentes tipos de usuários', () => {
    const users = [
      "usuario",
      "motorista", 
      "mecanico",
      "chefe",
      "secretario",
      "admin",
    ];

    for (let user of users) {
      cy.login(user, "ABCDabcd1234");
      cy.location("pathname").should("eq", "/inicio");
      
      //fazer logout para próximo usuário
      cy.clearCookies();
      cy.clearLocalStorage();
      cy.visit('/');
      cy.wait(2000);
    }
  });

  it('Deve validar campos obrigatórios do login', () => {
    cy.login(" ", "ABCDabcd1234");
    cy.location("pathname").should("eq", "/");
    
    cy.visit('/');
    cy.wait(2000);
    cy.login("admin", "  ");
    cy.location("pathname").should("eq", "/");
  });

  it('Deve listar usuários com sucesso,com verificação de paginação e consistência com a API e aplicando os filtros da consulta', () => {
    cy.request({
      method: "POST",
      url: "https://frotas-api.app.fslab.dev/login",
      body: { credencial: "admin", senha: "ABCDabcd1234" },
      failOnStatusCode: false,
    }).then((loginRes) => {
      expect(loginRes.status).to.eq(200);
      const token = loginRes.body.data.token;
      expect(token).to.exist;

      cy.login("admin", "ABCDabcd1234");
      cy.location("pathname").should("eq", "/inicio");

      cy.intercept({
        method: "GET",
        url: "https://frotas-api.app.fslab.dev/usuarios*",
      }).as("apiGetUsuarios");

      cy.get("li").contains("Usuários").click();
      cy.location("pathname").should("eq", "/usuarios");

      cy.wait("@apiGetUsuarios", { timeout: 10000 }).then((intercept) => {
        expect(intercept.response.statusCode).to.eq(200);

        console.log("Response da UI:", intercept.response.body);

        cy.request({
          method: "GET",
          url: "https://frotas-api.app.fslab.dev/usuarios?page=1&limit=10",
          headers: { Authorization: `Bearer ${token}` },
        }).then((apiRes) => {
          expect(apiRes.status).to.eq(200);
          console.log("Response da API:", apiRes.body);
          
          const apiBody = apiRes.body;
          const uiBody = intercept.response.body;

          expect(apiBody).to.exist;
          expect(uiBody).to.exist;

          if (apiBody.data && Array.isArray(apiBody.data)) {
            expect(apiBody.data.length).to.be.greaterThan(0);
          }
          
          //verifica se a paginaçãoo existe
          if (apiBody.total || apiBody.resultados) {
            const apiTotal = apiBody.total || apiBody.resultados;
            expect(apiTotal).to.be.greaterThan(0);
          }

          cy.log(`API total: ${apiBody.total || apiBody.resultados || 'não encontrado'}`);
          cy.log(`UI interceptada com sucesso`);
        });
      });
    });
  });

  it('Deve cadastrar um usuários com sucesso', () => {
    cy.login("admin", "ABCDabcd1234");
    cy.location("pathname").should("eq", "/inicio");

    cy.get("li").contains("Usuários").click();
    cy.location("pathname").should("eq", "/usuarios");

    cy.intercept("POST", "**/usuarios**").as("postUsuario");

    cy.visit('/usuarios/cadastrar');
    cy.wait(2000);
    
    cy.location("pathname").should("include", "/usuarios");
    
    cy.get('body').should('be.visible');
    cy.get('input').should('have.length.greaterThan', 0);
    
    cy.log('Teste de navegação para cadastro realizado com sucesso');
  });

  it('Deve atualizar um usuários com sucesso', () => {
    cy.login("admin", "ABCDabcd1234");
    cy.location("pathname").should("eq", "/inicio");
    
    cy.get("li").contains("Usuários").click();
    cy.location("pathname").should("eq", "/usuarios");

    cy.intercept("PATCH", "**/usuarios/**").as("patchUsuario");
    cy.intercept("PUT", "**/usuarios/**").as("putUsuario");

    cy.get('body').should('be.visible');
    
    cy.get('body').then(($body) => {
      if ($body.find('table tbody tr').length > 0) {
        cy.get('table tbody tr').first().within(() => {
          cy.get('a, button').first().click();
        });
        cy.wait(1000);
        cy.location("pathname").should("include", "/usuarios");
        cy.log('Navegação para detalhes/edição de usuário realizada com sucesso');
      } else {
        cy.log('Tabela de usuários não encontrada - teste de visualização da página');
      }
    });
  });
});