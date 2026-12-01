# PRAXIS — Assistente Pedagógico

Aplicativo web instalável para preparar o lançamento das atividades dos estudantes nas colunas A e B (e demais colunas identificadas) do SIAP.

## Organização do sistema

- O PRAXIS é o aplicativo principal e abre em uma aba própria, separada da tela do SIAP.
- Um conector mínimo no navegador adiciona o botão **Abrir PRAXIS** ao SIAP e faz a comunicação local entre as duas abas.
- O professor seleciona a coluna, cola uma nota por linha, confere a quantidade e prepara o preenchimento.
- A lógica mantém as posições originais dos alunos, pula linhas sem campo editável e interrompe quando encontra campos ambíguos ou indisponíveis.
- O conector preenche os campos de atividade. Não marca frequência, não altera situação de transferência e não clica em Salvar.

## Instalação do conector de desenvolvimento

### Chrome e Edge
1. Baixe e extraia o ZIP deste repositório.
2. Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
3. Ative o modo do desenvolvedor.
4. Clique em **Carregar sem compactação** e selecione a pasta `integracao`.
5. Abra o SIAP e clique em **Abrir PRAXIS**. O aplicativo abre em outra aba, não em um painel sobre o SIAP.

### Firefox
1. Abra `about:debugging#/runtime/this-firefox`.
2. Selecione **Carregar extensão temporária**.
3. Escolha `integracao/manifest.json`.
4. Abra o SIAP e clique em **Abrir PRAXIS**.

O carregamento temporário do Firefox é destinado a testes e pode precisar ser repetido após reiniciar o navegador.

## Fluxo de lançamento
1. Abra no SIAP a tela que contém as colunas de atividades.
2. Clique em **Abrir PRAXIS**.
3. Selecione a coluna A ou B.
4. Cole uma nota por linha, na ordem exata da turma. Preserve as linhas dos estudantes sem campo editável.
5. Clique em **Conferir sequência** e depois em **Preencher no SIAP**.
6. Confira os campos e faça o salvamento oficial manualmente.

## Segurança e limites
O conector lê as listas `.listaDeNotas` e os itens `.item`, conforme a lógica do lançador anterior. As mensagens entre as abas validam origem e janela de origem. Não informe credenciais do SIAP no PRAXIS. O salvamento oficial continua sob responsabilidade do professor.
