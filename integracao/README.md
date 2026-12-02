# PRAXIS 4.4 — Conector silencioso do SIAP

O PRAXIS é o aplicativo independente. A extensão funciona como ponte técnica entre o PRAXIS e a sessão autenticada do SIAP.

**A integração não cria abas, janelas, pop-ups, painéis ou botões no SIAP.** A consulta é feita por um documento interno da extensão, fora da tela, usando requisições autenticadas e leitura do HTML retornado pelo sistema.

## Instalação ou atualização

1. Baixe o ZIP do repositório PRAXIS e extraia os arquivos.
2. Abra `chrome://extensions`.
3. Ative **Modo do desenvolvedor**.
4. Se a extensão PRAXIS antiga já estiver instalada, clique em **Recarregar** depois de substituir os arquivos locais; se estiver apontando para outra pasta, remova a extensão antiga e carregue a pasta atualizada.
5. Clique em **Carregar sem compactação** e selecione a pasta `integracao` extraída do ZIP.
6. Confirme que a versão exibida é **0.4.7**.

## Uso para validação da integração silenciosa

1. Entre normalmente no SIAP pelo mesmo perfil do Chrome. O PRAXIS não pede nem armazena senha.
2. Abra o aplicativo PRAXIS pelo endereço do GitHub Pages.
3. No PRAXIS, clique em **Atualizar conexão**. A extensão tentará consultar os filtros do Diário do Professor sem abrir qualquer página do SIAP.
4. Se a conexão for estabelecida, selecione ano, composição, série, bimestre, turno e disciplina; depois use **Buscar turmas** e **Abrir turma no PRAXIS**.
5. A etapa atual valida a consulta dos filtros, a navegação por postbacks e a leitura das colunas A e B. O botão de lançamento permanece bloqueado por segurança até que o mecanismo de salvamento automático seja validado nessa arquitetura.

## Escopo

- Exclusivo para atividades nas colunas A e B; não mistura o PRAXIS com o AXIS ou avaliações de bloco.
- A turma, as disciplinas, as séries e os estudantes são identificados dinamicamente a partir das respostas do SIAP.
- A leitura associa estudantes pela matrícula e identifica transferidos pela situação retornada pelo sistema.
- Não altera frequência, transferência ou outras notas.
- Não clica no botão oficial Salvar.
- Não solicita nem armazena senha ou valores de cookies.
- Se a sessão expirar ou as requisições silenciosas forem bloqueadas pelo navegador ou pelo SIAP, será necessário autenticar-se normalmente e tentar novamente.
- Nenhuma nota deve ser lançada enquanto o PRAXIS indicar que o lançamento está em validação.
