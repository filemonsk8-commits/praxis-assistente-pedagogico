# PRAXIS — Assistente Pedagógico

**Finalidade exclusiva:** preparar e lançar as atividades dos estudantes nas **colunas A e B** do SIAP.

O PRAXIS não é um sistema de lançamento de Avaliação/Prova de Bloco. Não possui fluxo para esse tipo de avaliação.

## Organização

- O PRAXIS é o aplicativo principal e abre em uma aba própria, separada do SIAP.
- O conector do navegador apenas acrescenta o botão **Abrir PRAXIS** ao SIAP e faz a comunicação local entre as duas abas.
- O aplicativo oferece somente a seleção das colunas A e B.
- O professor cola uma nota por linha, preservando a ordem original dos estudantes.
- As posições sem campo editável são mantidas e puladas; situações ambíguas ou campos indisponíveis interrompem o preenchimento.
- O conector preenche somente campos de atividade. Não marca frequência, não altera situação de transferência e não clica em Salvar.

## Instalação do conector

### Chrome e Edge
1. Baixe e extraia o ZIP deste repositório.
2. Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
3. Ative o modo do desenvolvedor.
4. Clique em **Carregar sem compactação** e selecione a pasta `integracao`.
5. Abra a tela das atividades no SIAP e clique em **Abrir PRAXIS**. O app abre em uma aba separada.

### Firefox
1. Abra `about:debugging#/runtime/this-firefox`.
2. Selecione **Carregar extensão temporária**.
3. Escolha `integracao/manifest.json`.
4. Abra a tela das atividades no SIAP e clique em **Abrir PRAXIS**.

## Fluxo

1. Abra no SIAP a tela das atividades.
2. Clique em **Abrir PRAXIS**.
3. Selecione **Coluna A — Atividades** ou **Coluna B — Atividades**.
4. Cole uma nota por linha, mantendo uma linha para cada posição da turma. Não remova as linhas dos alunos sem campo editável.
5. Clique em **Conferir sequência** e depois em **Preencher no SIAP**.
6. Confira os campos e faça o salvamento oficial manualmente.

## Segurança

Não informe credenciais do SIAP no PRAXIS. As mensagens entre as abas validam origem e janela de origem. O conector não aciona o botão oficial Salvar.
