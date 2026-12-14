const WHATS_NUMERO = '5511994009369';

function formataZap(valor) {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function form() {
  const f = document.querySelector('[data-form]');
  if (!f) return;

  const aviso = document.querySelector('[data-aviso]');
  const ok = document.querySelector('[data-ok]');
  const okTexto = document.querySelector('[data-ok-texto]');
  const whatsBtn = document.querySelector('[data-whats]');
  const nome = f.elements.nome;
  const whatsapp = f.elements.whatsapp;
  const projeto = f.elements.projeto;
  const campos = [nome, whatsapp, projeto];

  whatsapp.addEventListener('input', () => {
    whatsapp.value = formataZap(whatsapp.value);
  });

  for (const campo of campos) {
    const limpa = () => {
      campo.classList.remove('is-erro');
      campo.removeAttribute('aria-invalid');
      if (aviso && !campos.some(c => c.classList.contains('is-erro'))) {
        aviso.textContent = '';
      }
    };
    campo.addEventListener('input', limpa);
    campo.addEventListener('change', limpa);
  }

  f.addEventListener('submit', e => {
    e.preventDefault();

    const vNome = nome.value.trim();
    const dZap = whatsapp.value.replace(/\D/g, '');
    const vProjeto = projeto.value;

    const faltam = [];
    if (!vNome) faltam.push(nome);
    if (!dZap) faltam.push(whatsapp);
    if (!vProjeto) faltam.push(projeto);

    for (const campo of campos) {
      campo.classList.remove('is-erro');
      campo.removeAttribute('aria-invalid');
    }

    if (faltam.length) {
      for (const campo of faltam) {
        campo.classList.add('is-erro');
        campo.setAttribute('aria-invalid', 'true');
      }
      if (aviso) aviso.textContent = 'Preencha os três campos para continuar.';
      faltam[0].focus();
      return;
    }

    if (dZap.length < 10) {
      whatsapp.classList.add('is-erro');
      whatsapp.setAttribute('aria-invalid', 'true');
      if (aviso) aviso.textContent = 'Confira o WhatsApp: com DDD, só números.';
      whatsapp.focus();
      return;
    }

    const primeiro = vNome.split(/\s+/)[0];
    const msg = `Olá, Djhone! Meu nome é ${vNome} (${whatsapp.value}). Gostaria de conversar sobre ${vProjeto.toLowerCase()} com a PYRAN.`;

    f.hidden = true;
    if (aviso) {
      aviso.textContent = '';
      aviso.hidden = true;
    }
    if (okTexto) {
      okTexto.textContent = `Obrigado, ${primeiro}. Sua mensagem sobre ${vProjeto.toLowerCase()} está pronta para continuar no WhatsApp com Djhone Fernandes.`;
    }
    if (whatsBtn) {
      whatsBtn.href = `https://wa.me/${WHATS_NUMERO}?text=${encodeURIComponent(msg)}`;
    }
    if (ok) ok.hidden = false;
  });
}
