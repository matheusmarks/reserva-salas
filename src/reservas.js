// Regras de reserva de salas (SPEC-001).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];

// Horário encostado não conta: 16h–18h depois de 14h–16h não é conflito (CA-2).
function sobrepoe(inicio, fim, outra) {
  return inicio < new Date(outra.fim) && fim > new Date(outra.inicio);
}

// A SPEC usa ISO 8601 com fuso -03:00. A reserva guarda o instante em UTC.
function isoMenos3(data) {
  const local = new Date(data.getTime() - 3 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  const dataLocal = `${local.getUTCFullYear()}-${p(local.getUTCMonth() + 1)}-${p(local.getUTCDate())}`;
  const hora = `${p(local.getUTCHours())}:${p(local.getUTCMinutes())}:${p(local.getUTCSeconds())}`;
  return `${dataLocal}T${hora}-03:00`;
}

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 * @param {number} [id]    próximo id, quando a lista pode ter buraco depois de um cancelamento
 */
export function criarReserva(reservas, pedido, agora = new Date(), id) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };

  if (inicio < agora) return { status: 400, erro: 'A reserva não pode começar no passado' };

  const conflito = reservas.find((outra) => outra.sala === pedido.sala && sobrepoe(inicio, fim, outra));
  if (conflito) {
    return {
      status: 409,
      erro: `A sala ${pedido.sala} já está reservada de ${isoMenos3(new Date(conflito.inicio))} até ${isoMenos3(new Date(conflito.fim))}. Escolha outro horário ou outra sala.`,
    };
  }

  const reserva = {
    id: id ?? reservas.reduce((maior, r) => Math.max(maior, r.id), 0) + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
  };
  return { status: 201, reserva };
}

/**
 * Decide se uma reserva pode ser cancelada. Não altera a lista e não usa o relógio.
 * @param {Array} reservas
 * @param {number} id
 * @param {string} responsavel  valor do header x-responsavel
 */
export function cancelarReserva(reservas, id, responsavel) {
  if (!responsavel) return { status: 400, erro: 'Informe o header x-responsavel' };

  const reserva = reservas.find((r) => r.id === id);
  if (!reserva) return { status: 404, erro: 'Reserva não foi encontrada' };
  if (reserva.responsavel !== responsavel) return { status: 403, erro: 'Só quem reservou pode cancelar' };
  return { status: 200, reserva };
}
