import React, { useState, useEffect } from 'react';
import InputMask from 'react-input-mask';
import { buscarCEP } from '../services/cepService';
import { Endereco } from '../types';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';

interface FormularioEnderecoProps {
  onEnderecoChange: (endereco: Endereco | null) => void;
}

const FormularioEndereco: React.FC<FormularioEnderecoProps> = ({ onEnderecoChange }) => {
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState<Endereco>({
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    pais: 'Brasil'
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length === 8) {
      handleBuscarCEP(cleanCEP);
    } else {
      setErro('');
    }
  }, [cep]);

  useEffect(() => {
    const isValid = 
      endereco.cep.replace(/\D/g, '').length === 8 &&
      endereco.rua.trim() !== '' &&
      endereco.numero.trim() !== '' &&
      endereco.bairro.trim() !== '' &&
      endereco.cidade.trim() !== '' &&
      endereco.estado.trim() !== '';
    
    onEnderecoChange(isValid ? endereco : null);
  }, [endereco]);

  const handleBuscarCEP = async (cleanCEP: string) => {
    setLoading(true);
    setErro('');
    try {
      const data = await buscarCEP(cleanCEP);
      if (data) {
        setEndereco(prev => ({
          ...prev,
          cep: cleanCEP,
          rua: data.logradouro,
          bairro: data.bairro,
          cidade: data.localidade,
          estado: data.uf
        }));
      } else {
        setErro('CEP não encontrado.');
      }
    } catch (error) {
      setErro('Erro ao buscar CEP. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEndereco(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-6 bg-zinc-900/50 p-6 rounded-2xl border border-white/10">
      <div className="flex items-center gap-2 mb-2">
        <MapPin size={18} className="text-emerald-400" />
        <h3 className="text-sm font-bold uppercase tracking-widest">Endereço de Entrega</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">CEP</label>
          <div className="relative">
            <InputMask
              mask="99999-999"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
              placeholder="00000-000"
            />
            {loading && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 size={16} className="animate-spin text-emerald-400" />
              </div>
            )}
          </div>
          {erro && (
            <div className="flex items-center gap-1 text-red-400 text-[10px] font-bold uppercase tracking-widest">
              <AlertCircle size={12} />
              {erro}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">País</label>
          <input
            type="text"
            name="pais"
            value={endereco.pais}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="Brasil"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Rua / Logradouro</label>
          <input
            type="text"
            name="rua"
            value={endereco.rua}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="Nome da rua"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Número</label>
          <input
            type="text"
            name="numero"
            value={endereco.numero}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="123"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Complemento (Opcional)</label>
          <input
            type="text"
            name="complemento"
            value={endereco.complemento}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="Apto, Bloco, etc."
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Bairro</label>
          <input
            type="text"
            name="bairro"
            value={endereco.bairro}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="Bairro"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Cidade</label>
          <input
            type="text"
            name="cidade"
            value={endereco.cidade}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="Cidade"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Estado (UF)</label>
          <input
            type="text"
            name="estado"
            value={endereco.estado}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            placeholder="SP"
            maxLength={2}
          />
        </div>
      </div>
    </div>
  );
};

export default FormularioEndereco;
