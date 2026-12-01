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

1. Abra o SIAP uma primeira vez no navegador e entre normalmente com sua conta.
2. Deixe aberta a tela de edição das atividades A/B ao menos uma vez para que o conector memorize o endereço dessa tela durante a sessão do navegador.
3. Abra o aplicativo PRAXIS pelo ícone instalado ou pelo endereço do GitHub Pages.
4. Se a aba do SIAP for fechada, o PRAXIS tentará recriá-la em segundo plano no último endereço de atividades conhecido, reutilizando a sessão autenticada do mesmo perfil do navegador.
5. Escolha Coluna A ou B, cole as notas na ordem dos alunos e confira a sequência.
6. Inicie o lançamento pelo PRAXIS. O conector preenche um campo por vez, dispara a mudança de campo e confere se o valor permaneceu na tela. Essa conferência não comprova a gravação no servidor; após um teste controlado, é necessário atualizar a página e confirmar que o SIAP manteve a nota.
7. O SIAP executa o salvamento automático ao sair de cada campo, conforme o comportamento informado pelo professor. O conector não clica em Salvar.

## Escopo e segurança

- Exclusivo para atividades nas colunas A e B; não lança provas ou avaliações de bloco.
- Associa cada campo ao estudante pela matrícula do SIAP, conferindo a correspondência nas duas listas antes de liberar o lançamento.
- Identifica estudantes com situação `T` como transferidos e preserva seus campos; situação de matrícula desconhecida, matrícula ausente ou duplicada bloqueia o lançamento.
- Mantém a ordem original dos estudantes e preserva posições sem campo editável.
- Interrompe diante de campos ambíguos ou alterações na tela.
- Não marca frequência, não altera situação de transferência e não clica no botão oficial Salvar.
- Não solicita nem armazena sua senha do SIAP.
- Se a aba do SIAP for fechada, o conector tenta reabri-la em segundo plano usando o último endereço de atividades conhecido nesta sessão do navegador.
- Na primeira utilização, é necessário abrir o SIAP e autenticar-se normalmente; o conector não armazena senha nem cookies.
- Se a sessão expirar, o SIAP poderá exibir a tela de autenticação. O professor deverá entrar novamente; o PRAXIS não contorna autenticação.
- O navegador precisa permanecer aberto. Fechar o navegador encerra a comunicação e a memória temporária do último endereço de atividades.
- Se a aba do SIAP for aberta pela primeira vez em um navegador sem endereço de atividades conhecido, será necessário entrar no SIAP e navegar até a tela de atividades A/B uma vez.
