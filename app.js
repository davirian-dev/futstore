// FUTSTORE BRASIL
if (typeof window !== "undefined" && !window.lucide) window.lucide = { createIcons() {} };

// TRAVA DE VENDAS (23/12/2026): interruptor único em index.html
// (window.FUTSTORE_VENDAS_ATIVAS). Pausado por decisão do Davi: vitrine fica,
// nenhum caminho chega em checkout/Pix/pedido. Religar = true + deploy, com OK dele.
const VENDAS_ATIVAS = typeof window !== "undefined" && window.FUTSTORE_VENDAS_ATIVAS === true;
const AVISO_VENDAS_PAUSADAS = "Vendas pausadas no momento. A vitrine continua no ar pra tu conhecer os mantos, mas não estamos aceitando pedidos nem pagamentos agora — sem data prometida pra voltar.";
function vendasPausadas() { return !VENDAS_ATIVAS; }
function bloquearSePausado() {
    if (VENDAS_ATIVAS) return false;
    try { trackFutstore("venda_pausada_bloqueada", {}); } catch (e) {}
    alert(AVISO_VENDAS_PAUSADAS);
    return true;
}
function aplicarTravaVendas() {
    if (VENDAS_ATIVAS) return;
    document.documentElement.classList.add("vendas-pausadas");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "FutStore Brasil: vitrine de camisas padrão tailandês (peças inspiradas, sem licença oficial). Vendas pausadas no momento — sem pedidos nem pagamentos.");
    // OG/Twitter também: link compartilhado não pode prometer Pix com venda pausada.
    document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]').forEach((m) => {
        m.setAttribute("content", "Vitrine de camisas padrão tailandês, peças inspiradas sem licença oficial. Vendas pausadas — sem pedidos nem pagamentos.");
    });
    // Qualquer folha visível prometendo 5% OFF vira aviso de pausa (volta sozinho ao religar).
    document.querySelectorAll("div, p, span, h3, li").forEach((el) => {
        if (el.children.length === 0 && /5% OFF/.test(el.textContent || "")) {
            el.textContent = "Vendas pausadas no momento";
        }
    });
    const top = document.getElementById("top-announcement-bar");
    if (top) {
        top.className = "bg-amber-400 text-black py-2.5 px-4 text-[11px] sm:text-xs font-black tracking-wide flex items-center justify-center shadow-md text-center";
        top.innerHTML = "<span>Vendas pausadas no momento — vitrine aberta, sem pedidos nem pagamentos. Sem data prometida pra voltar.</span>";
    }
    const sub = document.querySelector(".nix-sub");
    if (sub) sub.textContent = "Padrão tailandês, escudo bordado e caimento atlético. Peças inspiradas — não são produtos oficiais licenciados. Vendas pausadas no momento: dá pra conhecer os mantos, mas não estamos aceitando pedidos.";
    document.querySelectorAll(".nix-spec").forEach((el) => {
        if (/Pix/.test(el.textContent)) el.innerHTML = "<b>Pausado</b><span>vendas temporariamente pausadas</span>";
        if (/Frete/.test(el.textContent)) el.innerHTML = "<b>Frete</b><span>volta a ser combinado quando as vendas reabrirem</span>";
    });
    const heroBtn = document.querySelector("button[onclick*=\"como-comprar\"]");
    if (heroBtn) heroBtn.textContent = "Vendas pausadas";
    // Botões estáticos de compra/checkout/Pix: desabilita e rotula.
    const compraRe = /adicionarAoCarrinhoModal|comprarViaWhatsAppDireto|iniciarCheckoutDireto|gerarPixComDados|copiarPixChave|enviarComprovanteZap|aplicarCupomCarrinho/;
    document.querySelectorAll("button[onclick]").forEach((btn) => {
        if (!compraRe.test(btn.getAttribute("onclick") || "")) return;
        btn.disabled = true;
        btn.setAttribute("aria-disabled", "true");
        btn.classList.remove("pulse-glow");
        btn.classList.add("opacity-50", "cursor-not-allowed");
        btn.innerHTML = "Vendas pausadas";
    });
    document.querySelectorAll("#modal-checkout-pix input, #modal-checkout-pix button[type=submit]").forEach((el) => { el.disabled = true; });
    const pixLinha = document.getElementById("modal-prod-pix-linha");
    if (pixLinha) pixLinha.innerHTML = "<strong class=\"text-amber-300\">Vendas pausadas</strong> — preço de vitrine, sem pedidos no momento";
    const ctaFixo = document.getElementById("nix-cta");
    if (ctaFixo) ctaFixo.textContent = "Vendas pausadas · ver os mantos";
    const cupom = document.getElementById("input-cupom-carrinho");
    if (cupom) { cupom.disabled = true; cupom.placeholder = "Vendas pausadas"; }
    // Aviso dentro do carrinho (carrinho antigo salvo continua visível, sem checkout).
    const cartFooter = document.querySelector("#modal-carrinho .border-t");
    if (cartFooter && !document.getElementById("aviso-vendas-pausadas-carrinho")) {
        const aviso = document.createElement("div");
        aviso.id = "aviso-vendas-pausadas-carrinho";
        aviso.className = "mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed";
        aviso.textContent = AVISO_VENDAS_PAUSADAS;
        cartFooter.prepend(aviso);
    }
    // Seções que descrevem o fluxo de compra ganham o aviso na frente.
    document.querySelectorAll(".nix-sec").forEach((sec) => {
        const h = sec.querySelector("h2");
        if (!h || !/Como pedir|Por que a FutStore|Entrega sem letra|Ficha do torcedor/.test(h.textContent)) return;
        if (sec.querySelector(".aviso-vendas-pausadas")) return;
        const aviso = document.createElement("p");
        aviso.className = "aviso-vendas-pausadas";
        aviso.style.cssText = "margin:10px 0;padding:12px 14px;border-radius:14px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);color:#fde68a;font-size:14px;line-height:1.55";
        aviso.textContent = AVISO_VENDAS_PAUSADAS + " O passo a passo abaixo volta a valer quando a loja reabrir. Por enquanto, o WhatsApp e a ficha servem só pra lista de espera/alerta, sem pedido nem pagamento.";
        h.after(aviso);
    });
    // Rodapé "Pagamento": rotula a pausa em vez de vender Pix ativo.
    document.querySelectorAll("footer h4").forEach((h) => {
        if (!/^Pagamento$/.test((h.textContent || "").trim())) return;
        const box = h.parentElement;
        const p = box ? box.querySelector("p") : null;
        if (p) p.textContent = "Vendas pausadas: nenhum pagamento é aceito agora. Quando a loja reabrir, o pagamento volta a ser Pix direto para a loja, com comprovante no WhatsApp. Sem cartão/parcelamento no site.";
        const selos = box ? box.querySelector("div") : null;
        if (selos) selos.innerHTML = "<div>⏸️ Sem pedidos nem pagamentos no momento</div><div>💬 WhatsApp só pra lista de espera e dúvidas</div><div>🛡️ Não envie Pix pra ninguém em nome da FutStore agora</div>";
    });
    // WhatsApp flutuante: continua pra dúvida/lista de espera, com a pausa dita
    // no título, no aria-label e na mensagem que já vem escrita.
    document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
        a.setAttribute("rel", "noopener");
        if (!a.classList.contains("fixed")) return;
        a.title = "Vendas pausadas — falar com a FutStore no WhatsApp (lista de espera)";
        a.setAttribute("aria-label", a.title);
        try {
            const u = new URL(a.href);
            u.searchParams.set("text", "Olá! Sei que as vendas da FutStore estão pausadas. Quero entrar na lista de espera e ser avisado quando reabrir.");
            a.href = u.toString();
        } catch (e) {}
    });
    const fichaBtn = document.querySelector('button[onclick*="enviarFichaWhatsApp"]');
    if (fichaBtn) fichaBtn.textContent = "Enviar ficha e entrar na lista de espera";
}

let catalogo = [];
let produtoSelecionado = null;
let versaoSelecionada = 'torcedor'; // 'torcedor' (+0) ou 'jogador' (+20)
let tamanhoSelecionado = 'G';
let carrinho = [];
let cupomAplicado = null;

// Cupons de socio (desconto): o codigo em texto puro NAO fica mais no JS
// publico (24/12/2026). Aqui so o hash SHA-256 de "FUTSTORE-CUPOM-V1:"+codigo;
// a validacao em aplicarCupomCarrinho() calcula o hash do que foi digitado.
// ATENCAO: os codigos antigos ficaram publicos ate 24/12/2026 (JS ao vivo e
// historico do repo) — trate como vazados e ROTACIONE antes de reabrir a
// venda. Hash esconde da leitura casual, nao de forca bruta offline em codigo
// curto/adivinhavel; a correcao definitiva e validar cupom no servidor.
const CUPONS_SOCIO_HASH = {
    "c778b64c3bf3b0d99dd1a8ad1a4430da70dc548c508e3461e0c979c5447d55fd": { descontoPct: 10, socio: "Davi", tipo: "socio" },
    "bccc057982ae60bd92e5a32d67d3bcd086e6e2cad6b3df23b4b2da7a937457f1": { descontoPct: 10, socio: "Ruan", tipo: "socio" },
    "03505f83b038bc8075c4835eaef8d9977a1af965cfa9d425c5bc701d1d15966e": { descontoPct: 10, socio: "Guilherme", tipo: "socio" }
};
// Cupons de canal: SO rastreio (0% de desconto), publicos por desenho — vao na
// URL (?ref=...) dos links de divulgacao, nao sao segredo. Desconto novo e
// decisao comercial separada; se um dia derem desconto, saem daqui e viram
// hash/servidor igual aos de socio.
const CUPONS_CANAL = {
    "FUTGAMER": { descontoPct: 0, socio: "FutGamer", tipo: "canal" },
    "YOUTUBE": { descontoPct: 0, socio: "YouTube", tipo: "canal" },
    "INSTAGRAM": { descontoPct: 0, socio: "Instagram", tipo: "canal" },
    "TIKTOK": { descontoPct: 0, socio: "TikTok", tipo: "canal" },
    "BOLA": { descontoPct: 0, socio: "Bola na Rede", tipo: "canal" },
    "HUBFUT": { descontoPct: 0, socio: "Hub Fut", tipo: "canal" }
};
let origemFutstore = {};
function limparOrigem(v){ return String(v||"").trim().slice(0,80).replace(/[^\w\-\. ]/g,""); }
function capturarOrigem(){
    const q = new URLSearchParams(location.search);
    const nova = {};
    ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","ref"].forEach(k=>{ const v=limparOrigem(q.get(k)); if(v) nova[k]=v; });
    let salva = {};
    try { salva = JSON.parse(localStorage.getItem("futstore_origem")||"{}"); } catch(e) {}
    origemFutstore = Object.keys(nova).length ? { ...nova, landing: location.pathname, ts: new Date().toISOString() } : salva;
    if (Object.keys(nova).length) { try { localStorage.setItem("futstore_origem", JSON.stringify(origemFutstore)); } catch(e) {} }
    const refCupom = String(origemFutstore.ref||"").toUpperCase();
    const cupomUrl = String(q.get("cupom")||"").toUpperCase();
    const canal = CUPONS_CANAL[refCupom] ? refCupom : (CUPONS_CANAL[cupomUrl] ? cupomUrl : "");
    if (canal && !cupomAplicado) cupomAplicado = { codigo: canal, ...CUPONS_CANAL[canal] };
    return origemFutstore;
}
function origemTexto(){
    const o = origemFutstore || {};
    const partes = [o.utm_source,o.utm_medium,o.utm_campaign,o.ref].filter(Boolean);
    if (cupomAplicado) partes.push("cupom "+cupomAplicado.codigo);
    return partes.length ? partes.join(" / ") : "site direto";
}
function trackFutstore(evento, dados){
    const payload = { event: evento, loja: "futstore", origem: origemTexto(),
        utm_source: origemFutstore.utm_source||"", utm_medium: origemFutstore.utm_medium||"",
        utm_campaign: origemFutstore.utm_campaign||"", ref: origemFutstore.ref||"",
        cupom_codigo: cupomAplicado ? cupomAplicado.codigo : "", ...(dados||{}) };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    return payload;
}
function linkProduto(p){
    const u = new URL(location.pathname, location.origin);
    u.searchParams.set("produto", p.id);
    if (cupomAplicado && cupomAplicado.tipo === "canal") u.searchParams.set("ref", cupomAplicado.codigo.toLowerCase());
    else if (origemFutstore.ref) u.searchParams.set("ref", origemFutstore.ref);
    return u.toString();
}
async function compartilharProduto(id){
    const p = catalogo.find(x=>x.id===(id||(produtoSelecionado&&produtoSelecionado.id)));
    if(!p) return;
    const url = linkProduto(p);
    trackFutstore("compartilhar_produto",{produto_id:p.id,produto_nome:p.nome});
    try {
        if (navigator.share) { await navigator.share({title:p.nome+" — FutStore Brasil",text:"Olha esse manto na FutStore Brasil:",url}); return; }
        throw new Error("sem share");
    } catch(e) {
        try { await navigator.clipboard.writeText(url); alert("Link do produto copiado:\n"+url); }
        catch(_){ prompt("Copie o link do produto:",url); }
    }
}


// FICHA DO TORCEDOR (Lote B): localStorage apenas, sem backend e sem dado sensivel.
// So sai do aparelho se o cliente enviar no WhatsApp ou fechar pedido.
const FICHA_KEY = "futstore_ficha_torcedor";
function limparCampoFicha(v, max){ return String(v||"").replace(/[\u0000-\u001f<>]/g," ").trim().slice(0, max||60); }
function lerFichaTorcedor(){
    try { const f = JSON.parse(localStorage.getItem(FICHA_KEY)||"null"); return (f && typeof f==="object") ? f : null; }
    catch(e){ return null; }
}
function coletarFichaTorcedor(){
    return {
        time: limparCampoFicha(document.getElementById("ficha-time")?.value, 40),
        tamanho: limparCampoFicha(document.getElementById("ficha-tamanho")?.value, 4),
        versao: limparCampoFicha(document.getElementById("ficha-versao")?.value, 12),
        rival: limparCampoFicha(document.getElementById("ficha-rival")?.value, 40),
        local: limparCampoFicha(document.getElementById("ficha-local")?.value, 60),
        interesses: [...document.querySelectorAll('input[name="ficha-interesse"]:checked')].map(i=>i.value),
        consentimentoAlerta: !!document.getElementById("ficha-consentimento")?.checked,
        atualizadoEm: new Date().toISOString()
    };
}
function statusFicha(msg){ const el=document.getElementById("ficha-status"); if(el) el.textContent=msg; }
function aplicarTamanhoFicha(tam){
    const tamanhos=["P","M","G","GG","EGG"]; const idx=tamanhos.indexOf(tam); if(idx<0) return;
    const ruler=document.getElementById("nix-ruler");
    if(ruler){ ruler.value=idx; ruler.dispatchEvent(new Event("input",{bubbles:true})); }
    window.futstoreTamanhoRuler=tam;
}
function carregarFichaTorcedor(){
    const f=lerFichaTorcedor(); if(!f) return;
    const set=(id,v)=>{ const el=document.getElementById(id); if(el&&v) el.value=v; };
    set("ficha-time",f.time); set("ficha-tamanho",f.tamanho); set("ficha-versao",f.versao);
    set("ficha-rival",f.rival); set("ficha-local",f.local);
    document.querySelectorAll('input[name="ficha-interesse"]').forEach(i=>{ i.checked=(f.interesses||[]).includes(i.value); });
    const c=document.getElementById("ficha-consentimento"); if(c) c.checked=!!f.consentimentoAlerta;
    aplicarTamanhoFicha(f.tamanho);
    statusFicha("Ficha carregada deste aparelho. Tu pode editar, enviar no WhatsApp ou apagar quando quiser.");
}
function salvarFichaTorcedor(){
    const f=coletarFichaTorcedor();
    if(!f.time && !f.tamanho){ statusFicha("Escolhe pelo menos teu time ou teu tamanho pra salvar a ficha."); return null; }
    try { localStorage.setItem(FICHA_KEY, JSON.stringify(f)); } catch(e){ statusFicha("Não consegui salvar neste navegador."); return null; }
    aplicarTamanhoFicha(f.tamanho);
    trackFutstore("ficha_salva",{tem_time:!!f.time,tem_tamanho:!!f.tamanho,interesses:f.interesses.join(",")||"nenhum",consentimento_alerta:f.consentimentoAlerta});
    statusFicha(f.consentimentoAlerta && f.interesses.length
        ? "Ficha salva neste aparelho. Pra ativar o alerta, toca em “Enviar ficha e ativar alerta” e manda a mensagem no WhatsApp."
        : "Ficha salva neste aparelho. Sem consentimento/interesse marcado, nenhum alerta é ativado.");
    return f;
}
function apagarFichaTorcedor(){
    try { localStorage.removeItem(FICHA_KEY); } catch(e){}
    ["ficha-time","ficha-tamanho","ficha-versao","ficha-rival","ficha-local"].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=""; });
    document.querySelectorAll('input[name="ficha-interesse"]').forEach(i=>{ i.checked=false; });
    const c=document.getElementById("ficha-consentimento"); if(c) c.checked=false;
    trackFutstore("ficha_apagada",{});
    statusFicha("Ficha apagada deste aparelho. Se tu já tinha ativado alerta no WhatsApp, responde SAIR na conversa pra cancelar lá também.");
}
function fichaTexto(f){
    f=f||lerFichaTorcedor(); if(!f) return "";
    const linhas=[];
    if(f.time) linhas.push("Time: "+f.time);
    if(f.tamanho) linhas.push("Tamanho: "+f.tamanho);
    if(f.versao) linhas.push("Versão: "+f.versao);
    if(f.rival) linhas.push("Rival proibido: "+f.rival);
    if(f.local) linhas.push("Bairro/cidade: "+f.local);
    if(f.interesses&&f.interesses.length) linhas.push("Alertas: "+f.interesses.join(", "));
    return linhas.length ? "Ficha do torcedor:\n"+linhas.map(l=>"• "+l).join("\n") : "";
}
function enviarFichaWhatsApp(){
    const f=salvarFichaTorcedor(); if(!f) return;
    if(!f.consentimentoAlerta || !f.interesses.length){
        statusFicha("Pra ativar alerta, marca pelo menos um tipo de alerta e o consentimento. Sem isso, a ficha fica só neste aparelho.");
        return;
    }
    const msg=(vendasPausadas()?"Olá! Sei que as vendas da FutStore estão pausadas. Quero entrar na lista de espera e ativar alerta pra quando reabrir.\n\n":"Olá! Quero ativar alerta da FutStore.\n\n")+fichaTexto(f)+"\n\nAutorizo aviso manual no WhatsApp só sobre esses alertas. Sei que posso cancelar respondendo SAIR.\nOrigem: "+origemTexto();
    trackFutstore("alerta_optin",{interesses:f.interesses.join(","),tem_time:!!f.time,tem_tamanho:!!f.tamanho});
    trackFutstore("cta_whatsapp",{contexto:"ficha_alerta"});
    window.open("https://wa.me/5571996815876?text="+encodeURIComponent(msg),"_blank");
}

// OFICIAL EM PROMOCAO (afiliado): DESLIGADO ate existir item real conferido.
// Preencher somente com link afiliado confirmado do Davi, preco e data de conferencia.
// Formato: {nome, loja, preco:"R$ 000,00", link:"https://...", conferidoEm:"22/12/2026"}
const OFERTAS_AFILIADAS = [];
function renderizarOfertasAfiliadas(){
    const sec=document.getElementById("oficial-promocao"); const grid=document.getElementById("grid-afiliados");
    if(!sec||!grid) return;
    const validas=OFERTAS_AFILIADAS.filter(o=>o&&o.nome&&o.loja&&o.preco&&o.conferidoEm&&/^https:\/\//.test(o.link||""));
    if(!validas.length){ sec.hidden=true; grid.innerHTML=""; return; }
    sec.hidden=false;
    grid.innerHTML=validas.map(o=>{
        const nome=limparCampoFicha(o.nome,90), loja=limparCampoFicha(o.loja,50), preco=limparCampoFicha(o.preco,30), data=limparCampoFicha(o.conferidoEm,20);
        return `<div class="nix-b"><h3>${nome}</h3><p><strong style="color:#fff">${preco}</strong> na ${loja}<br>Publicidade (link de afiliado) · preço conferido em ${data}, pode mudar.</p><p style="margin-top:12px"><a href="${o.link}" target="_blank" rel="sponsored noopener" onclick="trackFutstore('clique_afiliado',{loja:'${loja}'})" style="color:var(--nix-grn);font-weight:900;text-decoration:underline">Ver na loja parceira</a></p></div>`;
    }).join("");
}

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    capturarOrigem();
    trackFutstore("entrou",{pagina:location.pathname,produto_url:new URLSearchParams(location.search).get("produto")||""});
    document.addEventListener("click", (e)=>{
        const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
        if(!a) return;
        trackFutstore("cta_whatsapp",{contexto:"link_site"});
        try {
            const u = new URL(a.href); const txt = u.searchParams.get("text")||"";
            if(txt && !txt.includes("Origem:")) { u.searchParams.set("text", txt+"\nOrigem: "+origemTexto()); a.href=u.toString(); }
        } catch(_){}
    });
    aplicarTravaVendas();
    carregarProdutos();
    carregarFichaTorcedor();
    renderizarOfertasAfiliadas();
    carregarCarrinhoStorage();
    atualizarBadgeCarrinho();
    lucide.createIcons();
});

// 1. CARREGAR PRODUTOS DO JSON
async function carregarProdutos() {
    try {
        const res = await fetch("produtos.json");
        catalogo = await res.json();
        renderizarProdutos(catalogo);
        const slug = new URLSearchParams(location.search).get("produto");
        if (slug && catalogo.some(p=>p.id===slug)) abrirModalProduto(slug);
        document.getElementById("contador-produtos-vitrine").innerText = `${catalogo.length} itens no catálogo — disponibilidade a confirmar`;
    } catch (e) {
        console.error("Erro ao carregar catálogo:", e);
        document.getElementById("contador-produtos-vitrine").innerText = "Erro ao carregar catálogo.";
    }
}

// 2. RENDERIZAR VITRINE
function renderizarProdutos(lista) {
    const grid = document.getElementById("grid-produtos");
    grid.innerHTML = "";

    if (lista.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400">Nenhum manto encontrado com esse filtro.</div>`;
        return;
    }

    lista.forEach(p => {
        const card = document.createElement("div");
        card.className = "bg-pitch-800 border border-white/10 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between group shadow-lg";

        const precoPix = (p.preco * 0.95).toFixed(2).replace('.', ',');
        const precoParcela = (p.preco / 12).toFixed(2).replace('.', ',');

        card.innerHTML = `
            <div class="relative overflow-hidden aspect-square bg-black/40 cursor-pointer" onclick="abrirModalProduto('${p.id}')">
                <img src="${p.imagem}" alt="${p.nome}" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=700&q=80';" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[11px] font-bold text-emerald-400 border border-white/10">
                    ${p.tag}
                </span>
                ${vendasPausadas() ? `
                    <span class="absolute top-10 sm:top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[11px] font-black uppercase tracking-wide">
                        Vendas pausadas
                    </span>
                ` : p.pronta_entrega ? `
                    <span class="absolute top-10 sm:top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-emerald-500 text-black text-[11px] font-black uppercase tracking-wide">
                        Pronta Entrega
                    </span>
                ` : `
                    <span class="absolute top-10 sm:top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wide">
                        Sob Encomenda
                    </span>
                `}
            </div>

            <div class="p-3.5 sm:p-4 flex flex-col justify-between flex-1 space-y-3">
                <div>
                    <span class="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">${p.time}</span>
                    <h3 class="text-xs sm:text-sm font-bold text-white line-clamp-2 hover:text-emerald-400 transition-colors cursor-pointer" onclick="abrirModalProduto('${p.id}')">
                        ${p.nome}
                    </h3>
                </div>

                <div class="pt-2 border-t border-white/5">
                    <div class="flex items-baseline gap-2">
                        <span class="text-base sm:text-lg font-heading font-black text-emerald-400">R$ ${p.preco.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="text-[11px] text-slate-300 font-medium">
                        ${vendasPausadas() ? '<strong class="text-amber-300">Vendas pausadas</strong> — sem pedidos no momento' : `R$ ${precoPix} à vista no <strong class="text-emerald-400">Pix</strong> (5% OFF)`}
                    </div>
                </div>

                <div class="flex gap-2 pt-1">
                    <button onclick="abrirModalProduto('${p.id}')" class="flex-1 py-2 rounded-xl bg-white/5 hover:bg-emerald-500 hover:text-black text-slate-200 border border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-1.5">
                        <i data-lucide="eye" class="w-3.5 h-3.5"></i> Ver Manto
                    </button>
                    <button onclick="compartilharProduto('${p.id}')" class="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 border border-white/10 transition-all" title="Compartilhar link deste produto" aria-label="Compartilhar ${p.nome}">
                        <i data-lucide="share-2" class="w-4 h-4"></i>
                    </button>
                    ${vendasPausadas()
                        ? '<button disabled aria-disabled="true" class="p-2 rounded-xl bg-white/10 text-slate-400 cursor-not-allowed" title="Vendas pausadas"><i data-lucide="pause-circle" class="w-4 h-4"></i></button>'
                        : `<button onclick="adicionarDiretoRapido('${p.id}')" class="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black transition-all" title="Adicionar ao Carrinho"><i data-lucide="shopping-bag" class="w-4 h-4"></i></button>`}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    lucide.createIcons();
}

// 3. FILTRO POR CATEGORIA
function filtrarCategoria(cat) {
    document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("text-emerald-400"));
    const active = document.getElementById(`nav-cat-${cat}`);
    if (active) active.classList.add("text-emerald-400");

    const titulos = {
        'todos': 'Mantos Mais Vendidos',
        'brasileiros': 'Times Brasileiros (Série A & B)',
        'europeus': 'Times Europeus (Champions & Ligas)',
        'selecoes': 'Seleções Nacionais',
        'retro': 'Mantos Retrô & Históricos',
        'infantil_feminina': 'Linha Feminina & Infantil',
        'agasalhos': 'Agasalhos & Jaquetas Corta-Vento'
    };

    document.getElementById("titulo-vitrine").innerText = titulos[cat] || 'Catálogo de Mantos';

    if (cat === 'todos') {
        renderizarProdutos(catalogo);
    } else {
        const filtrados = catalogo.filter(p => p.categoria === cat);
        renderizarProdutos(filtrados);
    }

    const vitrineEl = document.getElementById("vitrine");
    if (vitrineEl) vitrineEl.scrollIntoView({ behavior: "smooth" });
}

// 4. FILTRO RÁPIDO PELO ESCUDO DO TIME
function buscarPorTime(time) {
    const filtrados = catalogo.filter(p => p.time.toLowerCase().includes(time.toLowerCase()) || p.nome.toLowerCase().includes(time.toLowerCase()));
    document.getElementById("titulo-vitrine").innerText = `Mantos do ${time}`;
    renderizarProdutos(filtrados);
    document.getElementById("vitrine").scrollIntoView({ behavior: "smooth" });
}

// 5. BARRA DE BUSCA INTELIGENTE HEADER (DROPDOWN EM TEMPO REAL)
function buscarProdutos(termo) {
    const q = termo.trim().toLowerCase();
    const dropdown = document.getElementById("dropdown-busca");
    const btnLimpar = document.getElementById("btn-limpar-busca");

    if (!q) {
        dropdown.classList.add("hidden");
        dropdown.innerHTML = "";
        if (btnLimpar) btnLimpar.classList.add("hidden");
        if (window.innerWidth < 768) renderizarProdutos(catalogo);
        return;
    }

    if (btnLimpar) btnLimpar.classList.remove("hidden");

    const resultados = catalogo.filter(p => 
        p.nome.toLowerCase().includes(q) || 
        p.time.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.descricao.toLowerCase().includes(q)
    );

    // No celular o dropdown fica dentro do header oculto (hidden md:block):
    // filtra a vitrine direto pra busca mostrar resultado.
    if (window.innerWidth < 768) {
        document.getElementById("titulo-vitrine").innerText = `Resultados para "${termo}"`;
        renderizarProdutos(resultados);
        return;
    }

    dropdown.classList.remove("hidden");

    if (resultados.length === 0) {
        const emptyDiv = document.createElement("div");
        emptyDiv.className = "p-4 text-center text-xs text-slate-400";
        emptyDiv.textContent = `Nenhum manto encontrado para "${termo}". Tente "Flamengo", "Real", "2002"...`;
        dropdown.innerHTML = "";
        dropdown.appendChild(emptyDiv);
        return;
    }

    dropdown.innerHTML = `
        <div class="text-[11px] uppercase font-bold text-slate-400 px-3 py-1">Resultados (${resultados.length}):</div>
        ${resultados.slice(0, 5).map(p => `
            <div onclick="abrirModalProduto('${p.id}'); fecharDropdownBusca();" class="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                <img src="${p.imagem}" class="w-10 h-10 object-cover rounded-lg border border-white/10">
                <div class="flex-1 min-w-0">
                    <div class="text-xs font-bold text-white truncate">${p.nome}</div>
                    <div class="text-[11px] text-emerald-400 font-mono">R$ ${p.preco.toFixed(2).replace('.', ',')} • ${p.time}</div>
                </div>
                <i data-lucide="chevron-right" class="w-4 h-4 text-slate-500"></i>
            </div>
        `).join('')}
    `;
    lucide.createIcons();
}

function fecharDropdownBusca() {
    const d = document.getElementById("dropdown-busca");
    if (d) d.classList.add("hidden");
}

function limparBusca() {
    const inp = document.getElementById("input-busca-header");
    if (inp) inp.value = "";
    fecharDropdownBusca();
    const btnLimpar = document.getElementById("btn-limpar-busca");
    if (btnLimpar) btnLimpar.classList.add("hidden");
    renderizarProdutos(catalogo);
}

// 6. MODAL DO PRODUTO (ONDE A VENDA ACONTECE)
function abrirModalProduto(id) {
    const p = catalogo.find(item => item.id === id);
    if (!p) return;

    produtoSelecionado = p;
    versaoSelecionada = 'torcedor';
    tamanhoSelecionado = window.futstoreTamanhoRuler || 'G';

    // Imagem e Tag
    document.getElementById("modal-prod-img").src = p.imagem;
    document.getElementById("modal-prod-tag").innerText = p.tag;
    document.getElementById("modal-prod-nome").innerText = p.nome;

    // Preços
    atualizarPrecoModal();

    // Prazo
    const prazoTag = document.getElementById("modal-prod-prazo-tag");
    if (vendasPausadas()) {
        prazoTag.className = "font-bold text-amber-300";
        prazoTag.innerText = "Vendas pausadas — sem pedidos nem pagamentos no momento";
    } else if (p.pronta_entrega) {
        prazoTag.className = "font-bold text-emerald-400";
        prazoTag.innerText = "Pronta entrega — confirmar disponibilidade e prazo no WhatsApp";
    } else {
        prazoTag.className = "font-bold text-amber-400";
        prazoTag.innerText = "Sob encomenda — prazo confirmado no WhatsApp antes de pagar";
    }

    // Resetar campos de personalização
    const checkPers = document.getElementById("check-personalizar");
    if (checkPers) checkPers.checked = false;
    document.getElementById("campos-personalizacao").classList.add("hidden");
    document.getElementById("input-personaliza-nome").value = "";
    document.getElementById("input-personaliza-num").value = "";
    document.getElementById("select-patch").value = "sem_patch";

    // Resetar botões de versão e tamanho
    selecionarVersao('torcedor');
    selecionarTamanho(tamanhoSelecionado);

    // Limpar cálculo frete
    document.getElementById("resultado-frete-rapido").classList.add("hidden");
    document.getElementById("input-calc-cep").value = "";

    document.getElementById("modal-produto").classList.remove("hidden");
    try { const u=new URL(location.href); u.searchParams.set("produto",p.id); history.replaceState(null,"",u); } catch(e){}
    trackFutstore("viu_produto",{produto_id:p.id,produto_nome:p.nome,time:p.time,valor:p.preco});
    lucide.createIcons();
}

function fecharModalProduto() {
    document.getElementById("modal-produto").classList.add("hidden");
    try { const u=new URL(location.href); u.searchParams.delete("produto"); history.replaceState(null,"",u); } catch(e){}
}

function selecionarVersao(versao) {
    versaoSelecionada = versao;
    const btnTorcedor = document.getElementById("btn-versao-torcedor");
    const btnJogador = document.getElementById("btn-versao-jogador");
    const labelInfo = document.getElementById("label-versao-info");

    if (versao === 'torcedor') {
        btnTorcedor.className = "p-2.5 rounded-xl border border-emerald-500 bg-emerald-500/10 text-emerald-400 text-xs font-bold text-left transition-all";
        btnJogador.className = "p-2.5 rounded-xl border border-white/10 bg-white/5 text-slate-300 text-xs font-bold text-left hover:border-white/30 transition-all";
        labelInfo.innerText = "Torcedor (Escudo Bordado Tradicional)";
    } else {
        btnJogador.className = "p-2.5 rounded-xl border border-emerald-500 bg-emerald-500/10 text-emerald-400 text-xs font-bold text-left transition-all";
        btnTorcedor.className = "p-2.5 rounded-xl border border-white/10 bg-white/5 text-slate-300 text-xs font-bold text-left hover:border-white/30 transition-all";
        labelInfo.innerText = "Jogador (+R$ 20, Tecido Respirável Slim)";
    }
    atualizarPrecoModal();
}

function selecionarTamanho(tam) {
    tamanhoSelecionado = tam;
    document.querySelectorAll(".tam-btn").forEach(btn => {
        if (btn.innerText === tam) {
            btn.className = "tam-btn py-2.5 rounded-xl bg-emerald-500 text-black border border-emerald-400 font-black text-xs shadow-md";
        } else {
            btn.className = "tam-btn py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold text-xs text-slate-300";
        }
    });
}

function togglePersonalizacao() {
    const checked = document.getElementById("check-personalizar").checked;
    const campos = document.getElementById("campos-personalizacao");
    if (checked) {
        campos.classList.remove("hidden");
    } else {
        campos.classList.add("hidden");
    }
    atualizarPrecoModal();
}

function atualizarPrecoModal() {
    if (!produtoSelecionado) return;
    let base = produtoSelecionado.preco;
    if (versaoSelecionada === 'jogador') base += 20.00;

    const checkPers = document.getElementById("check-personalizar");
    if (checkPers && checkPers.checked) base += 25.00;

    const selectPatch = document.getElementById("select-patch");
    if (selectPatch && selectPatch.value !== 'sem_patch') base += 15.00;

    document.getElementById("modal-prod-preco").innerText = `R$ ${base.toFixed(2).replace('.', ',')}`;
    document.getElementById("modal-prod-preco-antigo").innerText = "";
}

// FRETE: sem consulta a transportadora no site; valor/prazo confirmados no WhatsApp.
function calcularFreteRapido() {
    if (vendasPausadas()) {
        const resDiv = document.getElementById("resultado-frete-rapido");
        resDiv.classList.remove("hidden");
        resDiv.className = "text-[11px] p-2.5 rounded-lg bg-amber-500/10 text-amber-200 border border-amber-500/20";
        resDiv.innerText = AVISO_VENDAS_PAUSADAS;
        return;
    }
    const cep = document.getElementById("input-calc-cep").value.replace(/\D/g, '');
    const resDiv = document.getElementById("resultado-frete-rapido");
    resDiv.classList.remove("hidden");
    if (cep.length !== 8) {
        resDiv.className = "text-[11px] p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20";
        resDiv.innerText = "Digite um CEP válido com 8 dígitos.";
        return;
    }
    resDiv.className = "text-[11px] p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 space-y-1";
    resDiv.innerHTML = `Frete para o CEP ${cep.slice(0,5)}-${cep.slice(5)} é confirmado no WhatsApp antes do pagamento (não está incluso no total do site). <a class="underline font-bold" target="_blank" href="https://wa.me/5571996815876?text=${encodeURIComponent('Olá! Qual o frete e prazo para o CEP ' + cep + '?')}">Perguntar agora</a>`;
}

// 7. CARRINHO DE COMPRAS
function carregarCarrinhoStorage() {
    const local = localStorage.getItem("futstore_carrinho");
    if (local) {
        try {
            carrinho = JSON.parse(local);
        } catch(e) {
            carrinho = [];
        }
    }
}

function salvarCarrinhoStorage() {
    localStorage.setItem("futstore_carrinho", JSON.stringify(carrinho));
    atualizarBadgeCarrinho();
}

function atualizarBadgeCarrinho() {
    const totalItens = carrinho.reduce((acc, it) => acc + it.qtd, 0);
    const badge = document.getElementById("badge-carrinho");
    if (badge) badge.innerText = totalItens;
}

function adicionarDiretoRapido(id) {
    if (bloquearSePausado()) return;
    const p = catalogo.find(item => item.id === id);
    if (!p) return;

    carrinho.push({
        id: p.id,
        nome: p.nome,
        time: p.time,
        preco: p.preco,
        imagem: p.imagem,
        versao: 'torcedor',
        tamanho: window.futstoreTamanhoRuler || 'G',
        personalizado: false,
        estampa: null,
        qtd: 1
    });

    salvarCarrinhoStorage();
    trackFutstore("add_carrinho",{produto_id:p.id,produto_nome:p.nome,valor:p.preco,tamanho:window.futstoreTamanhoRuler||'G',versao:'torcedor'});
    abrirModalCarrinho();
}

function adicionarAoCarrinhoModal() {
    if (bloquearSePausado()) return;
    if (!produtoSelecionado) return;

    let precoFinal = produtoSelecionado.preco;
    if (versaoSelecionada === 'jogador') precoFinal += 20.00;

    const checkPers = document.getElementById("check-personalizar").checked;
    let estampaObj = null;

    if (checkPers) {
        precoFinal += 25.00;
        const nome = document.getElementById("input-personaliza-nome").value.trim().toUpperCase() || "CAMISA 10";
        const numero = document.getElementById("input-personaliza-num").value.trim() || "10";
        const patchVal = document.getElementById("select-patch").value;
        let patchTxt = "Sem Patch";

        if (patchVal !== 'sem_patch') {
            precoFinal += 15.00;
            const patchesNomes = {
                'champions': 'Patch Champions League',
                'libertadores': 'Patch Libertadores',
                'brasileirao': 'Patch Brasileirão',
                'copa_mundo': 'Patch Copa do Mundo'
            };
            patchTxt = patchesNomes[patchVal] || 'Patch de manga';
        }

        estampaObj = { nome, numero, patch: patchTxt };
    }

    carrinho.push({
        id: produtoSelecionado.id,
        nome: produtoSelecionado.nome,
        time: produtoSelecionado.time,
        preco: precoFinal,
        imagem: produtoSelecionado.imagem,
        versao: versaoSelecionada,
        tamanho: tamanhoSelecionado,
        personalizado: checkPers,
        estampa: estampaObj,
        qtd: 1
    });

    salvarCarrinhoStorage();
    trackFutstore("add_carrinho",{produto_id:produtoSelecionado.id,produto_nome:produtoSelecionado.nome,valor:precoFinal,tamanho:tamanhoSelecionado,versao:versaoSelecionada});
    fecharModalProduto();
    abrirModalCarrinho();
}

function abrirModalCarrinho() {
    renderizarCarrinhoItens();
    document.getElementById("modal-carrinho").classList.remove("hidden");
    lucide.createIcons();
}

function fecharModalCarrinho() {
    document.getElementById("modal-carrinho").classList.add("hidden");
}

function renderizarCarrinhoItens() {
    const listaDiv = document.getElementById("carrinho-itens-lista");
    listaDiv.innerHTML = "";

    if (carrinho.length === 0) {
        listaDiv.innerHTML = `
            <div class="py-12 text-center text-slate-400 space-y-2">
                <i data-lucide="shopping-bag" class="w-10 h-10 mx-auto opacity-30"></i>
                <div class="text-xs">Seu carrinho está vazio.</div>
                <button onclick="fecharModalCarrinho()" class="text-xs text-emerald-400 font-bold underline">Escolher um Manto</button>
            </div>
        `;
        atualizarTotaisCarrinho(0);
        return;
    }

    let subtotal = 0;

    carrinho.forEach((it, idx) => {
        subtotal += (it.preco * it.qtd);
        const itemEl = document.createElement("div");
        itemEl.className = "flex items-start gap-3 p-3 rounded-2xl bg-pitch-900 border border-white/5";

        const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        const detalhesEstampa = it.personalizado ? `
            <div class="text-[11px] text-purple-300 font-mono mt-0.5">
                Silk: <strong>${esc(it.estampa.nome)} #${esc(it.estampa.numero)}</strong> • ${esc(it.estampa.patch)}
            </div>
        ` : `<div class="text-[11px] text-slate-500">Sem personalização (lisa)</div>`;

        itemEl.innerHTML = `
            <img src="${it.imagem}" class="w-14 h-14 object-cover rounded-xl border border-white/10 shrink-0">
            <div class="flex-1 min-w-0">
                <div class="text-xs font-bold text-white truncate">${it.nome}</div>
                <div class="text-[11px] text-slate-400">
                    Tam: <strong class="text-white">${it.tamanho}</strong> | Versão: <strong class="text-white capitalize">${it.versao}</strong>
                </div>
                ${detalhesEstampa}
                <div class="text-xs font-heading font-black text-emerald-400 mt-1">
                    R$ ${(it.preco * it.qtd).toFixed(2).replace('.', ',')}
                </div>
            </div>
            <button onclick="removerItemCarrinho(${idx})" class="p-1 text-slate-500 hover:text-red-400 transition-colors">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        `;
        listaDiv.appendChild(itemEl);
    });

    atualizarTotaisCarrinho(subtotal);
    lucide.createIcons();
}

function removerItemCarrinho(index) {
    carrinho.splice(index, 1);
    salvarCarrinhoStorage();
    renderizarCarrinhoItens();
}

function atualizarTotaisCarrinho(subtotal) {
    let desconto = 0;
    if (cupomAplicado) {
        desconto = subtotal * (cupomAplicado.descontoPct / 100);
    }
    const comDesconto = Math.max(0, subtotal - desconto);
    const descontoPixExtra = comDesconto * 0.05; // 5% de desconto no Pix
    const totalFinalPix = comDesconto - descontoPixExtra;

    document.getElementById("carrinho-subtotal").innerText = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    document.getElementById("carrinho-desconto").innerText = `- R$ ${(desconto + descontoPixExtra).toFixed(2).replace('.', ',')}`;
    document.getElementById("carrinho-total").innerText = `R$ ${totalFinalPix.toFixed(2).replace('.', ',')}`;

    const barra=document.getElementById("barra-progresso-frete"); const txt=document.getElementById("txt-progresso-frete"); if(barra)barra.style.width="0%"; if(txt)txt.innerHTML="Frete não incluso — confirmar no WhatsApp antes de pagar";
}

// 8. CUPONS DE DESCONTO DOS SÓCIOS
async function hashCupomSocio(codigo) {
    if (!window.crypto || !crypto.subtle || !crypto.subtle.digest) return null;
    const dados = new TextEncoder().encode("FUTSTORE-CUPOM-V1:" + codigo);
    const buf = await crypto.subtle.digest("SHA-256", dados);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function aplicarCupomCarrinho() {
    if (bloquearSePausado()) return;
    const input = document.getElementById("input-cupom-carrinho");
    const codigo = input.value.trim().toUpperCase();
    const statusDiv = document.getElementById("msg-cupom-status");

    const hashSocio = CUPONS_CANAL[codigo] ? null : await hashCupomSocio(codigo);
    const cupomSocio = hashSocio ? CUPONS_SOCIO_HASH[hashSocio] : null;
    if (cupomSocio || CUPONS_CANAL[codigo]) {
        cupomAplicado = { codigo, ...(cupomSocio||CUPONS_CANAL[codigo]) };
        statusDiv.classList.remove("hidden");
        statusDiv.className = "text-[11px] text-emerald-400 font-bold";
        statusDiv.innerText = cupomAplicado.descontoPct > 0
            ? `✓ Cupom ${codigo} aplicado (${cupomAplicado.descontoPct}% de desconto pelo sócio ${cupomAplicado.socio})!`
            : `✓ Cupom ${codigo} registrado (${cupomAplicado.socio}). É cupom de indicação/rastreio, sem desconto extra.`;
        trackFutstore("cupom_aplicado",{cupom_tipo:cupomAplicado.tipo});
    } else {
        cupomAplicado = null;
        statusDiv.classList.remove("hidden");
        statusDiv.className = "text-[11px] text-red-400 font-bold";
        statusDiv.innerText = "Cupom inválido ou expirado.";
    }

    renderizarCarrinhoItens();
}

// 9. CHECKOUT INTELIGENTE (COLETA DADOS ESSENCIAIS E GERA NO PAINEL)
let pedidoAtualGerado = null;

function iniciarCheckoutDireto(modo) {
    if (bloquearSePausado()) return;
    if (carrinho.length === 0) {
        alert("Adicione pelo menos um manto ao carrinho para continuar.");
        return;
    }

    const subtotal = carrinho.reduce((acc, it) => acc + (it.preco * it.qtd), 0);
    const desconto = cupomAplicado ? subtotal * (cupomAplicado.descontoPct / 100) : 0;
    const totalPix = (subtotal - desconto) * 0.95;

    if (modo === 'pix') {
        trackFutstore("checkout_pix",{valor:totalPix,qtd_itens:carrinho.length});
        document.getElementById("btn-total-pix-dados").innerText = `R$ ${totalPix.toFixed(2).replace('.', ',')}`;
        document.getElementById("checkout-etapa-dados").classList.remove("hidden");
        document.getElementById("checkout-etapa-qrcode").classList.add("hidden");

        fecharModalCarrinho();
        document.getElementById("modal-checkout-pix").classList.remove("hidden");
        lucide.createIcons();
    } else {
        // Envio estruturado via WhatsApp
        let resumo = "🏆 *NOVO PEDIDO FUTSTORE BRASIL* 🏆\n\n";
        carrinho.forEach((it, idx) => {
            resumo += `*Manto ${idx + 1}:* ${it.nome}\n`;
            resumo += `• Tamanho: ${it.tamanho} | Versão: ${it.versao}\n`;
            if (it.personalizado) {
                resumo += `• Silk: ${it.estampa.nome} #${it.estampa.numero} (${it.estampa.patch})\n`;
            }
            resumo += `• Valor: R$ ${(it.preco * it.qtd).toFixed(2).replace('.', ',')}\n\n`;
        });

        if (cupomAplicado) {
            resumo += `🎟️ *Cupom Aplicado:* ${cupomAplicado.codigo} (${cupomAplicado.socio})\n`;
        }
        resumo += `💰 *Total com Desconto Pix:* R$ ${totalPix.toFixed(2).replace('.', ',')}\n\n`;
        const ft = fichaTexto(); if (ft) resumo += ft + "\n\n";
        resumo += `Origem: ${origemTexto()}\n\n`;
        resumo += `Gostaria de informar meus dados de entrega e tirar dúvidas de medidas!`;
        trackFutstore("cta_whatsapp",{contexto:"carrinho",valor:totalPix,qtd_itens:carrinho.length});

        const zapUrl = `https://wa.me/5571996815876?text=${encodeURIComponent(resumo)}`;
        window.open(zapUrl, '_blank');
    }
}


// Pix copia-e-cola (EMV/BR Code) com tamanhos corretos e CRC16-CCITT.
function montarPixCopiaCola(valor, txid) {
    if (vendasPausadas()) return ""; // trava: sem payload Pix com vendas pausadas
    const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
    // Chave Pix FORA do JS publico enquanto pausado (26/12/2026). Pre-reabertura:
    // configurar a chave por caminho nao publico (servidor/config) com OK do Davi;
    // sem chave configurada, nenhum payload e gerado (fail-closed).
    const chave = "";
    if (!chave) return "";
    const conta = campo('00', 'br.gov.bcb.pix') + campo('01', chave);
    const tx = String(txid || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***';
    let payload = campo('00','01') + campo('26', conta) + campo('52','0000') + campo('53','986')
        + campo('54', Number(valor).toFixed(2)) + campo('58','BR')
        + campo('59','FUTSTORE BRASIL') + campo('60','SALVADOR')
        + campo('62', campo('05', tx)) + '6304';
    let crc = 0xFFFF;
    for (let i = 0; i < payload.length; i++) {
        crc ^= payload.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
        crc &= 0xFFFF;
    }
    return payload + crc.toString(16).toUpperCase().padStart(4, '0');
}

function gerarPixComDados() {
    if (bloquearSePausado()) return;
    if (!montarPixCopiaCola(1, "CHECK")) { alert("Pix indisponível no momento. Não envie pagamento — chame a loja no WhatsApp."); return; }
    const nome = document.getElementById("chk-nome").value.trim();
    const whatsapp = document.getElementById("chk-whatsapp").value.trim().replace(/\D/g, '');
    const cpf = document.getElementById("chk-cpf").value.trim();
    const cep = document.getElementById("chk-cep").value.trim();
    const endereco = document.getElementById("chk-endereco").value.trim();

    if (!nome || !whatsapp || !endereco) {
        alert("Por favor, preencha todos os campos obrigatórios para o envio.");
        return;
    }

    const subtotal = carrinho.reduce((acc, it) => acc + (it.preco * it.qtd), 0);
    const desconto = cupomAplicado ? subtotal * (cupomAplicado.descontoPct / 100) : 0;
    const totalPix = (subtotal - desconto) * 0.95;

    // Gerar código único de pedido
    const idPedido = `FUT-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random()*9000+1000)}`;

    // Identificar sócio do cupom
    const socioResponsavel = cupomAplicado ? cupomAplicado.socio : "Davi";
    const cupomCodigo = cupomAplicado ? cupomAplicado.codigo : "SITE_DIRETO";

    const primeiroItem = carrinho[0];
    // Pedido persistido (local/nuvem): SEM nome, WhatsApp, CPF, CEP ou endereco.
    // Dado de entrega fica so em memoria e segue no WhatsApp da loja (comprovante).
    const novoPedido = {
        id: idPedido,
        data: new Date().toISOString().replace('T', ' ').slice(0, 16),
        periodo: new Date().toISOString().slice(0,10),
        item: carrinho.map(c => c.nome).join(', '),
        tamanho: primeiroItem.tamanho,
        personalizado: primeiroItem.personalizado,
        estampa: primeiroItem.estampa,
        valor: totalPix,
        cmv: totalPix * 0.48,
        taxas: 3.50,
        pagamento: "Pix",
        status: "Aguardando comprovante no WhatsApp",
        tipo_op: primeiroItem.personalizado ? "personalizacao" : "pago_separacao",
        canal: origemFutstore.utm_source || origemFutstore.ref || "Site",
        origem: origemTexto(),
        socio: socioResponsavel,
        cupom: cupomCodigo
    };

    pedidoAtualGerado = { ...novoPedido, cliente: nome, whatsapp: whatsapp.startsWith('55') ? whatsapp : `55${whatsapp}`, cep: cep, endereco: endereco };

    // Gravar diretamente no banco de pedidos dos sócios
    salvarNovoPedidoNoPainel(novoPedido);

    // Exibir QR Code
    document.getElementById("chk-codigo-gerado").innerText = `#${idPedido}`;
    document.getElementById("pix-valor-final").innerText = `R$ ${totalPix.toFixed(2).replace('.', ',')}`;

    const pixPayload = montarPixCopiaCola(totalPix, idPedido); window.__futstorePixPayload = pixPayload;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pixPayload)}`;
    document.getElementById("pix-qrcode-img").src = qrUrl;

    document.getElementById("checkout-etapa-dados").classList.add("hidden");
    document.getElementById("checkout-etapa-qrcode").classList.remove("hidden");
    lucide.createIcons();

    // Carrinho NAO e limpo antes do pagamento confirmado: se abandonar, nao perde tudo.
}

function salvarNovoPedidoNoPainel(pedido) {
    if (vendasPausadas()) return; // trava: nenhum pedido novo com vendas pausadas
    let pedidosAtuais = [];
    const local = localStorage.getItem("futstore_pedidos_admin");
    if (local) {
        try {
            pedidosAtuais = JSON.parse(local);
        } catch(e) {
            pedidosAtuais = [];
        }
    }
    // Adiciona no topo local
    pedidosAtuais.unshift(pedido);
    localStorage.setItem("futstore_pedidos_admin", JSON.stringify(pedidosAtuais));

    // Sincroniza no Firestore apenas o resumo sem dado pessoal (ver firestore.rules).
    // Nome/WhatsApp/CPF/endereco NUNCA sao gravados na nuvem.
    if (window.futstoreDb) {
        window.futstoreDb.collection("futstore_pedidos").doc(pedido.id).set(pedido)
            .then(() => console.log("✅ [Firebase] Pedido salvo na nuvem com sucesso:", pedido.id))
            .catch(err => console.error("⚠️ [Firebase] Erro ao sincronizar pedido:", err));
    }
}

function enviarComprovanteZap() {
    if (bloquearSePausado()) return;
    if (!pedidoAtualGerado) return;
    const msg = `Olá, Davi/Ruan/Guilherme! Acabei de realizar o pagamento Pix do pedido #${pedidoAtualGerado.id} no valor de R$ ${pedidoAtualGerado.valor.toFixed(2).replace('.', ',')}!\n\nCliente: ${pedidoAtualGerado.cliente}\nWhatsApp: ${pedidoAtualGerado.whatsapp}\nEndereço: ${pedidoAtualGerado.endereco} (CEP: ${pedidoAtualGerado.cep})\n${fichaTexto() ? fichaTexto()+"\n" : ""}Origem: ${origemTexto()}\n\nSegue o comprovante em anexo!`;
    trackFutstore("cta_whatsapp",{contexto:"comprovante_pix",valor:pedidoAtualGerado.valor});
    window.open(`https://wa.me/5571996815876?text=${encodeURIComponent(msg)}`, '_blank');
}

function fecharModalPix() {
    document.getElementById("modal-checkout-pix").classList.add("hidden");
}

function copiarPixChave() {
    if (bloquearSePausado()) return;
    const codigo = window.__futstorePixPayload || "";
    if (!codigo) { alert("Gere o Pix primeiro."); return; }
    navigator.clipboard.writeText(codigo).then(() => {
        document.getElementById("pix-copiado-sucesso").classList.remove("hidden");
        setTimeout(() => { const el=document.getElementById("pix-copiado-sucesso"); if(el) el.classList.add("hidden"); }, 4000);
    });
}

function comprarViaWhatsAppDireto() {
    if (bloquearSePausado()) return;
    if (!produtoSelecionado) return;
    const checkPers = document.getElementById("check-personalizar").checked;
    let msg = `Olá! Gostaria de comprar o seguinte manto:\n\n*${produtoSelecionado.nome}*\n• Tamanho: ${tamanhoSelecionado}\n• Versão: ${versaoSelecionada}\n`;

    if (checkPers) {
        const nome = document.getElementById("input-personaliza-nome").value.trim().toUpperCase() || "CAMISA 10";
        const num = document.getElementById("input-personaliza-num").value.trim() || "10";
        const patch = document.getElementById("select-patch").value;
        msg += `• Personalização Silk: ${nome} #${num} (${patch})\n`;
    }

    const ft = fichaTexto(); if (ft) msg += "\n" + ft + "\n";
    msg += `\nOrigem: ${origemTexto()}\nLink: ${linkProduto(produtoSelecionado)}\n\nPode me passar o prazo para o meu CEP?`;
    trackFutstore("cta_whatsapp",{contexto:"produto",produto_id:produtoSelecionado.id,produto_nome:produtoSelecionado.nome});
    window.open(`https://wa.me/5571996815876?text=${encodeURIComponent(msg)}`, '_blank');
}

// 10. TELA DE RASTREAMENTO
function abrirModalRastreio() {
    document.getElementById("modal-rastreamento").classList.remove("hidden");
    lucide.createIcons();
}

function fecharModalRastreio() {
    document.getElementById("modal-rastreamento").classList.add("hidden");
}

function rastrearEncomenda() {
    const cod = document.getElementById("input-rastreio-codigo").value.trim();
    const resDiv = document.getElementById("resultado-rastreio");
    if (!cod) { alert("Digite o código do pedido."); return; }
    resDiv.classList.remove("hidden");
    const esc = cod.replace(/[<>&"]/g, '');
    resDiv.innerHTML = `<div class="space-y-1.5 text-slate-300"><div><strong class="text-white font-mono">${esc}</strong></div><div>O site não tem rastreio automático. A loja confirma status, prazo e código da transportadora (quando houver) no WhatsApp.</div></div><a href="https://wa.me/5571996815876?text=${encodeURIComponent('Olá! Qual o status do pedido ' + cod + '?')}" target="_blank" class="mt-2 block text-center py-2 rounded-xl bg-white/5 hover:bg-emerald-500/10 text-emerald-400 font-bold text-xs">Perguntar no WhatsApp</a>`;
}

// 11. MINHA CONTA MODAL
function abrirModalMinhaConta() {
    abrirModalInstitucional('minha-conta');
}

// 12. MODAIS INSTITUCIONAIS COMPLETOS (POLÍTICAS CLARAS, TROCAS, GUIA DE MEDIDAS)
function abrirModalInstitucional(tipo) {
    const container = document.getElementById("institucional-conteudo");
    let html = "";

    if (tipo === 'guia-medidas') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="ruler" class="w-5 h-5"></i> Guia de Medidas (cm)
                </div>
                <p class="text-xs text-slate-300">Confira suas medidas antes de comprar para evitar pedidos de troca:</p>
                <div class="overflow-x-auto">
                    <table class="w-full text-xs text-left">
                        <thead>
                            <tr class="border-b border-white/10 text-emerald-400 font-bold">
                                <th class="py-2">Tamanho</th>
                                <th class="py-2">Largura (Tórax)</th>
                                <th class="py-2">Comprimento</th>
                                <th class="py-2">Peso Sugerido</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-white/5 text-slate-300">
                            <tr><td class="py-2 font-bold text-white">P</td><td>50 - 52 cm</td><td>69 - 71 cm</td><td>55 - 65 kg</td></tr>
                            <tr><td class="py-2 font-bold text-white">M</td><td>53 - 55 cm</td><td>72 - 74 cm</td><td>65 - 75 kg</td></tr>
                            <tr><td class="py-2 font-bold text-white">G</td><td>56 - 58 cm</td><td>75 - 77 cm</td><td>75 - 85 kg</td></tr>
                            <tr><td class="py-2 font-bold text-white">GG</td><td>59 - 61 cm</td><td>78 - 80 cm</td><td>85 - 95 kg</td></tr>
                            <tr><td class="py-2 font-bold text-white">EGG</td><td>62 - 64 cm</td><td>81 - 83 cm</td><td>95 - 110 kg</td></tr>
                        </tbody>
                    </table>
                </div>
                <div class="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs">
                    💡 <strong>Dica da Diretoria:</strong> Se preferir caimento mais folgado ou se for Versão Jogador (que é mais justa no corpo), recomendamos escolher 1 tamanho acima do habitual.
                </div>
            </div>
        `;
    } else if (tipo === 'trocas') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="rotate-ccw" class="w-5 h-5"></i> Política de Trocas e Devoluções
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">
                    Na FutStore a satisfação do cliente é primordial. Caso sua peça não tenha servido, você possui até <strong>7 dias corridos</strong> após o recebimento para solicitar a troca.
                </p>
                <div class="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-200 text-xs space-y-1 font-sans">
                    <div class="font-bold text-white flex items-center gap-1.5">
                        <i data-lucide="alert-triangle" class="w-4 h-4 text-red-400"></i> ATENÇÃO ÀS PEÇAS PERSONALIZADAS:
                    </div>
                    <div>
                        <strong>Camisas personalizadas com nome, número ou patchs específicos NÃO possuem troca nem devolução</strong>, exceto por defeito comprovado de fabricação, uma vez que são peças customizadas exclusivamente para você.
                    </div>
                </div>
            </div>
        `;
    } else if (tipo === 'como-comprar' && vendasPausadas()) {
        html = `<div class="space-y-4"><div class="flex items-center gap-2 text-amber-300 font-bold text-base font-heading"><i data-lucide="pause-circle" class="w-5 h-5"></i> Vendas pausadas</div><p class="text-xs text-slate-300 leading-relaxed">${AVISO_VENDAS_PAUSADAS}</p><p class="text-xs text-slate-300 leading-relaxed">A vitrine continua aberta pra tu conhecer os mantos e conferir medidas. Quando as vendas voltarem, o passo a passo de compra aparece aqui de novo.</p></div>`;
    } else if (tipo === 'como-comprar') {
        html = `<div class="space-y-4"><div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading"><i data-lucide="shopping-bag" class="w-5 h-5"></i> Como Comprar</div><ol class="space-y-3 text-xs text-slate-300 list-decimal list-inside leading-relaxed"><li>Escolha a peça, versão e tamanho e adicione ao carrinho.</li><li>Personalização nome/número: +R$ 25. Patch de manga: +R$ 15. Versão jogador: +R$ 20.</li><li>Confirme disponibilidade, frete e prazo no WhatsApp — frete não está incluso no total do site.</li><li>Pague no Pix com 5% OFF (QR ou copia e cola) e envie o comprovante no WhatsApp. Sem cartão/parcelamento e sem combo automático no site.</li></ol><p class="text-xs text-amber-300">Peças inspiradas em padrão tailandês, sem licença oficial de clubes, seleções ou ligas.</p></div>`;
    } else if (tipo === 'faq') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="help-circle" class="w-5 h-5"></i> Perguntas Frequentes (FAQ)
                </div>
                <div class="space-y-3 text-xs">
                    <div class="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong class="text-white block mb-1">Qual a qualidade das camisas?</strong>
                        <span class="text-slate-300">São peças inspiradas em padrão tailandês, com escudo bordado. Não são produtos oficiais licenciados por clubes, seleções ou ligas — confira fotos, medidas e acabamento no WhatsApp antes de comprar.</span>
                    </div>
                    <div class="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong class="text-white block mb-1">Qual o prazo de envio?</strong>
                        <span class="text-slate-300">Disponibilidade, frete e prazo são confirmados no WhatsApp antes do pagamento. O site não calcula frete nem promete data.</span>
                    </div>
                    <div class="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong class="text-white block mb-1">O Pix é seguro?</strong>
                        <span class="text-slate-300">O QR/copia-e-cola leva o valor do pedido; confira recebedor e valor no app do seu banco. A confirmação é manual: envie o comprovante no WhatsApp.</span>
                    </div>
                </div>
            </div>
        `;
    } else if (tipo === 'quem-somos') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="shield" class="w-5 h-5"></i> Quem Somos • FutStore Brasil
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">
                    A FutStore nasceu da paixão de três amigos de infância pelo futebol e pela cultura das camisas históricas e mantos sagrados.
                </p>
                <p class="text-xs text-slate-300 leading-relaxed">
                    Vendemos peças inspiradas em padrão tailandês (sem licença oficial de clubes/seleções), com preço e adicionais claros e atendimento humano no WhatsApp.
                </p>
            </div>
        `;
    } else if (tipo === 'prazos') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="truck" class="w-5 h-5"></i> Prazos de Entrega e Frete
                </div>
                <div class="text-xs text-slate-300 space-y-2 leading-relaxed">
                    <p>Frete, prazo e forma de envio são confirmados no WhatsApp antes do pagamento, conforme CEP e disponibilidade. O total do site não inclui frete.</p>
                </div>
            </div>
        `;
    } else if (tipo === 'privacidade') {
        html = `
            <div class="space-y-4">
                <div class="flex items-center gap-2 text-emerald-400 font-bold text-base font-heading">
                    <i data-lucide="lock" class="w-5 h-5"></i> Política de Privacidade
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">
                    Seus dados pessoais, endereço e informações de contato são utilizados única e exclusivamente para a emissão do pedido e entrega da sua encomenda. Não comercializamos dados com terceiros.
                </p>
            </div>
        `;
    } else if (tipo === 'minha-conta') {
        html = `<div class="space-y-4 text-center"><h3 class="text-base font-heading font-black text-white">Meus pedidos</h3><p class="text-xs text-slate-400">Ainda não há conta nem histórico automático no site. Para status do pedido, chame a loja no WhatsApp com o código FUT-...</p><a href="https://wa.me/5571996815876" target="_blank" class="block w-full py-2.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs">Chamar no WhatsApp</a></div>`;
    }

    if (vendasPausadas() && ["trocas", "prazos", "privacidade", "faq", "quem-somos"].includes(tipo)) {
        html = `<p class="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 leading-relaxed">${AVISO_VENDAS_PAUSADAS} O texto abaixo vale para pedidos antigos e volta a valer para pedidos novos quando a loja reabrir.</p>` + html;
    }
    container.innerHTML = html;
    document.getElementById("modal-institucional").classList.remove("hidden");
    lucide.createIcons();
}

function fecharModalInstitucional() {
    document.getElementById("modal-institucional").classList.add("hidden");
}



// QUIZ RÁPIDO DE TAMANHO (sem coletar dado sensível; só faixa escolhida na tela)
function calcularQuizTamanho(){
    const peso = document.querySelector('input[name="quiz-peso"]:checked');
    const altura = document.querySelector('input[name="quiz-altura"]:checked');
    const caimento = document.querySelector('input[name="quiz-caimento"]:checked');
    const out = document.getElementById("quiz-resultado");
    if(!peso || !altura || !caimento){ out.classList.remove("hidden"); out.innerHTML = "Escolhe as 3 opções pra eu recomendar teu tamanho."; return; }
    let idx = Number(peso.value); // 0=P ... 4=EGG pela faixa de peso do guia
    if (altura.value === "alto" && idx < 4) idx += 0; // altura alta: mantém, mas avisa comprimento
    if (caimento.value === "folgado" && idx < 4) idx += 1;
    if (caimento.value === "justo" && idx > 0) idx -= 0; // justo não reduz: versão jogador já é slim
    const tamanhos = ["P","M","G","GG","EGG"];
    const tam = tamanhos[idx];
    const ruler = document.getElementById("nix-ruler");
    if (ruler){ ruler.value = idx; ruler.dispatchEvent(new Event("input",{bubbles:true})); }
    window.futstoreTamanhoRuler = tam;
    const avisoAltura = altura.value === "alto" ? " Como tu é alto, confirma o comprimento no WhatsApp antes de fechar." : "";
    const avisoCaimento = caimento.value === "justo" ? " Pra caimento mais justo, a versão jogador (+R$ 20) é mais slim que a torcedor." : "";
    out.classList.remove("hidden");
    out.innerHTML = `<strong class="text-emerald-400 text-base">Teu tamanho provável: ${tam}</strong><br><span class="text-slate-300">Já deixei a régua em ${tam}. É recomendação pela faixa de peso do guia, não medida exata.${avisoAltura}${avisoCaimento}</span><div class="flex flex-wrap gap-2 mt-3"><a href="#vitrine" class="px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs">Ver mantos no ${tam}</a><a target="_blank" href="https://wa.me/5571996815876?text=${encodeURIComponent('Olá! Fiz o quiz de tamanho da FutStore e deu '+tam+'. Pode confirmar minhas medidas? Origem: '+origemTexto())}" class="px-4 py-2.5 rounded-xl bg-white/10 text-white font-bold text-xs">Confirmar no WhatsApp</a></div>`;
    trackFutstore("quiz_tamanho",{tamanho_recomendado:tam});
}
