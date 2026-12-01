# PRAXIS — Conector do SIAP

Este conector abre o aplicativo PRAXIS em uma aba separada e comunica a aplicação com a tela autenticada do SIAP.

O escopo deste conector são exclusivamente as **atividades nas colunas A e B**. O conector limita a leitura às duas primeiras listas de atividades identificadas na tela.

## Instalação
- Chrome/Edge: `chrome://extensions` ou `edge://extensions` → Modo do desenvolvedor → Carregar sem compactação → selecionar esta pasta.
- Firefox: `about:debugging#/runtime/this-firefox` → Carregar extensão temporária → selecionar `manifest.json`.

## Comportamento
- Lê as listas `.listaDeNotas` e os itens `.item`, conforme o código de lançamento de atividades.
- Expõe somente Coluna A e Coluna B no aplicativo.
- Preserva a posição original de cada aluno.
- Pula posições sem campo de nota.
- Interrompe se encontrar campos ambíguos ou indisponíveis.
- Preenche somente os campos da coluna selecionada.

Não é um lançador de prova de bloco. Não marca frequência, não altera situação de transferência e não aciona o botão oficial Salvar. O professor confere e salva no SIAP.
