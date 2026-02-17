// =============================================
// SUPABASE CONFIG
// =============================================
// Substitua pelas suas credenciais do Supabase
const SUPABASE_URL = 'SUA_SUPABASE_URL';
const SUPABASE_KEY = 'SUA_SUPABASE_ANON_KEY';

// Cliente Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// =============================================
// FUNÇÕES - LANDING PAGE
// =============================================

/**
 * Verifica se cliente existe pelo WhatsApp
 * Se não existir, cria novo cliente
 * Retorna o cliente (existente ou novo)
 */
async function getOrCreateCliente(nome, whatsapp) {
    const phoneClean = whatsapp.replace(/\D/g, '');
    
    // Buscar cliente existente
    const { data: existingClient } = await supabase
        .from('clientes')
        .select('*')
        .ilike('whatsapp', `%${phoneClean}%`)
        .maybeSingle();
    
    if (existingClient) {
        return existingClient;
    }
    
    // Criar novo cliente
    const { data: newClient, error } = await supabase
        .from('clientes')
        .insert([{ nome, whatsapp: phoneClean }])
        .select()
        .single();
    
    if (error) {
        console.error('Erro ao criar cliente:', error);
        throw error;
    }
    
    return newClient;
}

/**
 * Criar agendamento no Supabase
 */
async function criarAgendamento(clienteId, servico, data, horario) {
    const { data: agendamento, error } = await supabase
        .from('agendamentos')
        .insert([{
            cliente_id: clienteId,
            servico: servico,
            data: data,
            horario: horario,
            status: 'pendente'
        }])
        .select()
        .single();
    
    if (error) {
        console.error('Erro ao criar agendamento:', error);
        throw error;
    }
    
    return agendamento;
}

/**
 * Fluxo completo: verificar/criar cliente + criar agendamento + redirecionar WhatsApp
 */
async function processarAgendamento(nome, whatsapp, servico, servicoNome, servicoPreco, data, horario, whatsappEmpresa) {
    try {
        // 1. Verificar/criar cliente
        const cliente = await getOrCreateCliente(nome, whatsapp);
        
        // 2. Criar agendamento
        await criarAgendamento(cliente.id, servicoNome, data, horario);
        
        // 3. Redirecionar para WhatsApp
        const dateObj = new Date(data + 'T00:00:00');
        const dateStr = dateObj.toLocaleDateString('pt-BR', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
        
        const message = `*NOVO AGENDAMENTO* 📅

*Nome:* ${nome}
*WhatsApp:* ${whatsapp}

*Serviço:* ${servicoNome}
*Valor:* R$ ${servicoPreco.toFixed(2)}
*Data:* ${dateStr}
*Horário:* ${horario}

*Aguardo confirmação!* 💅`;

        const url = `https://wa.me/${whatsappEmpresa}?text=${encodeURIComponent(message)}`;
        
        return { success: true, url };
        
    } catch (error) {
        console.error('Erro no processamento:', error);
        return { success: false, error };
    }
}

// =============================================
// FUNÇÕES - ADMIN
// =============================================

/**
 * Buscar todos os agendamentos com dados do cliente
 */
async function buscarAgendamentos() {
    const { data, error } = await supabase
        .from('agendamentos')
        .select(`
            *,
            clientes (
                nome,
                whatsapp
            )
        `)
        .order('created_at', { ascending: false });
    
    if (error) {
        console.error('Erro ao buscar agendamentos:', error);
        return [];
    }
    
    return data || [];
}

/**
 * Buscar todos os clientes
 */
async function buscarClientes() {
    const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('created_at', { ascending: false });
    
    if (error) {
        console.error('Erro ao buscar clientes:', error);
        return [];
    }
    
    return data || [];
}

/**
 * Atualizar status do agendamento
 */
async function atualizarStatusAgendamento(id, novoStatus) {
    const { data, error } = await supabase
        .from('agendamentos')
        .update({ status: novoStatus })
        .eq('id', id)
        .select()
        .single();
    
    if (error) {
        console.error('Erro ao atualizar status:', error);
        throw error;
    }
    
    return data;
}

/**
 * Excluir agendamento
 */
async function excluirAgendamento(id) {
    const { error } = await supabase
        .from('agendamentos')
        .delete()
        .eq('id', id);
    
    if (error) {
        console.error('Erro ao excluir agendamento:', error);
        throw error;
    }
    
    return true;
}

/**
 * Inscrever-se em atualizações em tempo real
 */
function subscribeToAgendamentos(callback) {
    const channel = supabase
        .channel('agendamentos-changes')
        .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'agendamentos' },
            (payload) => {
                callback(payload);
            }
        )
        .subscribe();
    
    return channel;
}

/**
 * Inscrever-se em atualizações de clientes em tempo real
 */
function subscribeToClientes(callback) {
    const channel = supabase
        .channel('clientes-changes')
        .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'clientes' },
            (payload) => {
                callback(payload);
            }
        )
        .subscribe();
    
    return channel;
}
