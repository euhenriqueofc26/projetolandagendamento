/**
 * Supabase Sync - Sincronização em Background
 * Este arquivo faz a sincronização automática com o Supabase
 * sem alterar a funcionalidade original do sistema
 */

const SUPABASE_URL = 'https://gkyntodcbayurbccrcla.supabase.co';
const SUPABASE_KEY = 'sb_publishable_j_8KXSgqK3QkU4v4tzkYSg_TrEJM84E';

let supabase = null;

try {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch (e) {
    console.log('Supabase não configurado');
}

async function syncToSupabase(nome, whatsapp, servico, data, horario) {
    if (!supabase) return;
    
    try {
        const phoneClean = whatsapp.replace(/\D/g, '');
        
        // Verificar se cliente existe
        let { data: existingClient } = await supabase
            .from('clientes')
            .select('id')
            .ilike('whatsapp', `%${phoneClean}%`)
            .maybeSingle();
        
        let clienteId;
        
        if (existingClient) {
            clienteId = existingClient.id;
        } else {
            // Criar novo cliente
            const { data: newClient } = await supabase
                .from('clientes')
                .insert([{ nome: nome, whatsapp: phoneClean }])
                .select()
                .single();
            
            if (newClient) {
                clienteId = newClient.id;
            }
        }
        
        // Criar agendamento
        if (clienteId) {
            await supabase
                .from('agendamentos')
                .insert([{
                    cliente_id: clienteId,
                    servico: servico.name,
                    data: data,
                    horario: horario,
                    status: 'pendente'
                }]);
        }
        
        console.log('Sincronizado com Supabase com sucesso');
        
    } catch (error) {
        console.log('Erro ao sincronizar com Supabase:', error);
    }
}

async function syncFromSupabase() {
    if (!supabase) return null;
    
    try {
        const { data: agendamentos } = await supabase
            .from('agendamentos')
            .select('*, clientes(nome, whatsapp)')
            .order('created_at', { ascending: false });
        
        return agendamentos || [];
    } catch (error) {
        console.log('Erro ao buscar do Supabase:', error);
        return null;
    }
}
