# Entende Aí

## Executar no Replit

- O workflow `Start application` serve os arquivos estáticos na porta 5000.
- Para iniciar manualmente: `python3 -m http.server 5000 --bind 0.0.0.0`
- Abra o Preview do Replit para acessar a tela de login.

## Estrutura

- `index.html`: telas e marcação da aplicação.
- `styles.css`: estilos da interface.
- `script.js`: autenticação, navegação e funcionalidades da aplicação.

O frontend usa o cliente Supabase carregado por CDN no `index.html`. Para login, cadastro e dados persistidos, o projeto precisa continuar com acesso ao projeto Supabase configurado no `script.js`.