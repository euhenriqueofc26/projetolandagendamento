# Configuração do Supabase - Studio Nail

## Passo 1: Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie uma nova conta ou faça login
3. Clique em "New Project"
4. Preencha os dados:
   - Organization: (sua organização)
   - Name: studionail (ou outro nome)
   - Database Password: (crie uma senha forte)
   - Region: South America (São Paulo)
5. Clique em "Create new project"
6. Aguarde alguns minutos até o projeto estar pronto

## Passo 2: Executar Script SQL

1. No painel do Supabase, clique em "SQL Editor" no menu lateral
2. Clique em "New query"
3. Copie o conteúdo do arquivo `supabase-setup.sql`
4. Cole no editor e clique em "Run"

## Passo 3: Obter credenciais

1. Clique em "Project Settings" (ícone de engrenagem)
2. Clique em "API"
3. Copie:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public** (Project API keys): chave Starting with `eyJ...`

## Passo 4: Configurar arquivos

### index.html
Abra o arquivo e localize estas linhas no início do script:
```javascript
const SUPABASE_URL = 'https://SEU-PROJETO.supabase.co';
const SUPABASE_KEY = 'SUA_ANON_KEY_AQUI';
```

Substitua pelos valores copiados do Supabase.

### admin.html
Faça a mesma substituição:
```javascript
const SUPABASE_URL = 'https://SEU-PROJETO.supabase.co';
const SUPABASE_KEY = 'SUA_ANON_KEY_AQUI';
```

## Passo 5: Testar

1. Abra o `index.html` em um navegador
2. Faça um agendamento de teste
3. Abra o `admin.html` em outra aba/janela
4. Verifique se o agendamento aparece automaticamente
5. Atualize o status e veja a mudança em tempo real

## Estrutura do Banco

### Tabela: clientes
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | PK automático |
| nome | text | Nome do cliente |
| whatsapp | text | WhatsApp (único) |
| created_at | timestamp | Data de criação |

### Tabela: agendamentos
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | PK automático |
| cliente_id | uuid | FK para clientes |
| servico | text | Nome do serviço |
| data | date | Data do agendamento |
| horario | text | Horário |
| status | text | pendente/confirmado/cancelado |
| created_at | timestamp | Data de criação |

## Políticas de Segurança (RLS)

O script SQL já configura as políticas RLS para permitir:
- Insert público nas tabelas
- Select público nas tabelas
- Update público nas tabelas

**Importante**: Em produção, considere implementar autenticação!

## Troubleshooting

### Erro de CORS
Se receber erros de CORS, verifique se o projeto Supabase está configurado corretamente.

### Dados não aparecem
1. Verifique o console do navegador (F12)
2. Confirme que as credenciais estão corretas
3. Verifique se o script SQL foi executado

### Realtime não funciona
1. Verifique se a publicação foi habilitada (já está no script SQL)
2. Atualize a página e tente novamente
