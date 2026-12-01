# PRAXIS — Conector em segundo plano do SIAP

O PRAXIS é o aplicativo independente. Esta extensão é apenas a ponte técnica que permite ao aplicativo ler a tela autenticada do SIAP e preencher os campos de atividades.

**Não injeta botão, painel, menu ou qualquer interface dentro do SIAP.** Não abre o PRAXIS pelo SIAP.

## Instalação única

### Chrome
1. Baixe o ZIP do repositório e extraia a pasta.
2. Acesse `chrome://extensions`.
3. Ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta `integracao`.

### Edge
1. Acesse `edge://extensions`.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta `integracao`.

### Firefox
A versão atual foi preparada para Manifest V3 com service worker, arquitetura compatível com Chrome/Edge. O suporte a service worker de extensões varia entre navegadores e versões do Firefox; a compatibilidade no Firefox ainda precisa ser validada antes de ser considerada disponível.

## Uso diário

1. Abra o SIAP no navegador e entre normalmente com sua conta.
2. Deixe aberta a tela de edição das atividades.
3. Abra o aplicativo PRAXIS pelo ícone instalado ou pelo endereço do GitHub Pages.
4. O PRAXIS localiza a aba do SIAP em segundo plano. Não é necessário clicar em nada dentro do SIAP.
5. Escolha Coluna A ou B, cole as notas na ordem dos alunos, confira e preencha.
6. Confira o resultado e clique em **Salvar** diretamente no SIAP, se estiver tudo correto.

## Escopo e segurança

- Exclusivo para atividades nas colunas A e B; não lança provas ou avaliações de bloco.
- Mantém a ordem original dos estudantes e preserva posições sem campo editável.
- Interrompe diante de campos ambíguos ou alterações na tela.
- Não marca frequência, não altera situação de transferência e não clica no botão oficial Salvar.
- Não solicita nem armazena sua senha do SIAP.
- O SIAP precisa permanecer aberto e autenticado no mesmo navegador em que o conector está instalado.
