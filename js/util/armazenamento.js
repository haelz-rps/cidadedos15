// Leitura/gravação de JSON em storage sem nunca lançar.
// Importante: em quiosques restritos e modo anônimo o PRÓPRIO acesso a
// globalThis.localStorage pode lançar SecurityError — por isso o default
// é resolvido dentro do try, nunca na assinatura.

export function lerJSON(chave, storage) {
  try {
    const st = storage ?? globalThis.localStorage;
    const bruto = st.getItem(chave);
    return bruto === null ? null : JSON.parse(bruto);
  } catch (e) {
    return null;
  }
}

export function gravarJSON(chave, valor, storage) {
  try {
    const st = storage ?? globalThis.localStorage;
    st.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (e) {
    return false;
  }
}
