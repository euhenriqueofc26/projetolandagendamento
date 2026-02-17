-- =============================================
-- SCRIPT SQL - SUPABASE
-- Execute este script no SQL Editor do Supabase
-- =============================================

-- =============================================
-- TABELA: clientes
-- =============================================
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    whatsapp TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- TABELA: agendamentos
-- =============================================
CREATE TABLE IF NOT EXISTS agendamentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
    servico TEXT NOT NULL,
    data DATE NOT NULL,
    horario TEXT NOT NULL,
    status TEXT DEFAULT 'pendente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- HABILITAR RLS (Row Level Security)
-- =============================================
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;

-- =============================================
-- POLÍTICAS RLS - CLIENTES
-- =============================================

-- Permitir insert público na tabela clientes
CREATE POLICY "Permitir insert público em clientes"
ON clientes FOR INSERT
TO public
WITH CHECK (true);

-- Permitir select público na tabela clientes
CREATE POLICY "Permitir select público em clientes"
ON clientes FOR SELECT
TO public
USING (true);

-- Permitir update público na tabela clientes
CREATE POLICY "Permitir update público em clientes"
ON clientes FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- =============================================
-- POLÍTICAS RLS - AGENDAMENTOS
-- =============================================

-- Permitir insert público na tabela agendamentos
CREATE POLICY "Permitir insert público em agendamentos"
ON agendamentos FOR INSERT
TO public
WITH CHECK (true);

-- Permitir select público na tabela agendamentos
CREATE POLICY "Permitir select público em agendamentos"
ON agendamentos FOR SELECT
TO public
USING (true);

-- Permitir update público na tabela agendamentos
CREATE POLICY "Permitir update público em agendamentos"
ON agendamentos FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- =============================================
-- ÍNDICES PARA OTIMIZAÇÃO
-- =============================================
CREATE INDEX IF NOT EXISTS idx_clientes_whatsapp ON clientes(whatsapp);
CREATE INDEX IF NOT EXISTS idx_agendamentos_cliente_id ON agendamentos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_data ON agendamentos(data);
CREATE INDEX IF NOT EXISTS idx_agendamentos_status ON agendamentos(status);

-- =============================================
-- CONFIGURAÇÃO REALTIME
-- =============================================
-- Habilitar replicação para as tabelas
ALTER PUBLICATION supabase_realtime ADD TABLE clientes;
ALTER PUBLICATION supabase_realtime ADD TABLE agendamentos;

-- =============================================
-- FIM DO SCRIPT
-- =============================================
