# PRAXIS — Conector SIAP

Primeira versão de integração, deliberadamente em **modo somente leitura**.

## O que faz

- Adiciona o botão PRAXIS nas páginas do SIAP em `https://siap.educacao.go.gov.br/`.
- Abre o aplicativo PRAXIS em um painel dentro da página do SIAP.
- Lê localmente o título e a rota da página, tabelas, linhas com controles, seletores, caixas de seleção e campos editáveis.
- Transfere a leitura para o painel por mensagens locais entre a página e o aplicativo, validando a origem e a janela de origem.

## O que ainda não faz

- Não digita notas.
- Não altera presença ou situação de transferência.
- Não clica em botões do SIAP.
- Não salva lançamentos.
- Não envia dados dos estudantes para um servidor.

## Instalação de desenvolvimento

### Chrome, Edge e navegadores baseados em Chromium

1. Baixe ou clone este repositório.
2. Abra a página de extensões do navegador.
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta `integracao`.
5. Entre no SIAP e atualize a página. O botão PRAXIS deverá aparecer no canto inferior.

### Firefox

1. Abra `about:debugging#/runtime/this-firefox`.
2. Selecione **Carregar extensão temporária**.
3. Escolha `integracao/manifest.json`.
4. Entre no SIAP e atualize a página.

No Firefox, o carregamento temporário serve para testes e pode precisar ser repetido após fechar o navegador. A distribuição permanente exige empacotamento e assinatura.

## Compatibilidade

O PRAXIS como PWA é independente do conector e pode ser aberto nos navegadores que oferecem suporte a aplicativos web instaláveis. A leitura direta da página do SIAP exige um conector no navegador, pois uma página comum não pode acessar outra aba por segurança.

A compatibilidade móvel depende de o navegador permitir extensões ou outro conector compatível. Não se deve presumir que todos os navegadores móveis aceitem essa integração.

## Segurança

Esta versão é somente de leitura. O salvamento oficial no SIAP continua sendo feito pelo professor. Nunca informe credenciais do SIAP no PRAXIS.
