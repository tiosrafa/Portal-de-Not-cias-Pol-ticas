// A URL base para o seu arquivo JSON de notícias
let NOTICIAS_JSON_URL_BASE = 'noticias';
let idiomaAtual = 'pt'; // Idioma padrão

// Variáveis de paginação e pesquisa
let noticiasPorPagina = 6;
let paginaAtual = 1;
let noticiasGlobais = [];
let noticiasFiltradasPesquisa = [];

// Mapeia os textos estáticos da página
const textos = {
    pt: {
        tituloPrincipal: "Portal de Notícias Políticas",
        menuInicio: "Início",
        menuPolitica: "Política",
        menuBrasil: "Brasil",
        menuTecnologia: "Tecnologia",
        menuConflitos: "Conflitos",
        ultimasNoticias: "Últimas Notícias",
        semNoticias: "Nenhuma notícia encontrada na categoria",
        erroCarregar: "Houve um erro ao carregar as notícias",
        leiaMais: "Leia Mais",
        publicadoEm: "Publicado em",
        noticiaNaoEncontrada: "Notícia não encontrada",
        direitosReservados: "&copy; 2025 Portal de Notícias Políticas. Todos os direitos reservados."
    },
    en: {
        tituloPrincipal: "Political News Portal",
        menuInicio: "Home",
        menuPolitica: "Politics",
        menuBrasil: "Brazil",
        menuTecnologia: "Technology",
        menuConflitos: "Conflicts",
        ultimasNoticias: "Latest News",
        semNoticias: "No news found in category",
        erroCarregar: "There was an error loading the news",
        leiaMais: "Read More",
        publicadoEm: "Published on",
        noticiaNaoEncontrada: "News not found",
        direitosReservados: "&copy; 2025 Political News Portal. All rights reserved."
    }
};

// Função para atualizar o texto da página
function atualizarTextos() {
    document.querySelector('header h1').textContent = textos[idiomaAtual].tituloPrincipal;
    document.title = textos[idiomaAtual].tituloPrincipal;
    const navLinks = document.querySelectorAll('nav a');
    if (navLinks.length > 0) {
        navLinks[0].textContent = textos[idiomaAtual].menuInicio;
        if (navLinks.length > 1) {
            navLinks[1].textContent = textos[idiomaAtual].menuPolitica;
            navLinks[2].textContent = textos[idiomaAtual].menuBrasil;
            navLinks[3].textContent = textos[idiomaAtual].menuTecnologia;
            navLinks[4].textContent = textos[idiomaAtual].menuConflitos;
        }
    }
    const h2Element = document.querySelector('main h2');
    if (h2Element) {
        h2Element.textContent = textos[idiomaAtual].ultimasNoticias;
    }
    const footer = document.querySelector('footer p');
    if (footer) {
        footer.innerHTML = textos[idiomaAtual].direitosReservados;
    }
    const btnAnterior = document.getElementById('btn-anterior');
    if (btnAnterior) {
        btnAnterior.textContent = 'Anterior';
    }
    const btnProximo = document.getElementById('btn-proximo');
    if (btnProximo) {
        btnProximo.textContent = 'Próximo';
    }
    const barraPesquisa = document.getElementById('barra-pesquisa');
    if (barraPesquisa) {
        barraPesquisa.placeholder = idiomaAtual === 'pt' ? 'Pesquisar por título, conteúdo ou tags...' : 'Search by title, content, or tags...';
    }
}

// Função para mudar o idioma
function mudarIdioma(novoIdioma) {
    idiomaAtual = novoIdioma;
    localStorage.setItem('idioma', novoIdioma);

    noticiasGlobais = [];
    paginaAtual = 1;
    noticiasFiltradasPesquisa = [];

    atualizarTextos();
    if (document.getElementById('container-noticias')) {
        carregarNoticias();
    }
}

// Funções para carregar e renderizar as notícias
function renderizarNoticias(noticiasParaExibir, categoriaFiltrar) {
    const containerNoticias = document.getElementById('container-noticias');
    if (!containerNoticias) return;
    containerNoticias.innerHTML = '';

    if (noticiasParaExibir.length === 0) {
        containerNoticias.innerHTML = `<p class="sem-noticias">${textos[idiomaAtual].semNoticias} **${categoriaFiltrar.toUpperCase()}**.</p>`;
    } else {
        noticiasParaExibir.forEach(noticia => {
            const artigo = document.createElement('article');
            artigo.classList.add('noticia');
            artigo.innerHTML = `
                <img src="${noticia.imagem}" alt="Imagem da Notícia">
                <div>
                    <h3>${noticia.titulo}</h3>
                    <p>${noticia.conteudo.substring(0, 150)}...</p>
                    <a href="noticia.html?id=${noticia.id}&lang=${idiomaAtual}">${textos[idiomaAtual].leiaMais}</a>
                </div>
            `;
            containerNoticias.appendChild(artigo);
        });
    }
}

function atualizarPaginacao(noticiasParaPaginacao) {
    const btnAnterior = document.getElementById('btn-anterior');
    const btnProximo = document.getElementById('btn-proximo');

    if (btnAnterior) {
        btnAnterior.textContent = idiomaAtual === 'pt' ? 'Anterior' : 'Previous';
        btnAnterior.disabled = (paginaAtual === 1);
    }
    if (btnProximo) {
        btnProximo.textContent = idiomaAtual === 'pt' ? 'Próximo' : 'Next';
        const totalPaginas = Math.ceil(noticiasParaPaginacao.length / noticiasPorPagina);
        btnProximo.disabled = (paginaAtual >= totalPaginas);
    }
}

async function carregarNoticias(categoriaFiltrar = 'geral') {
    if (noticiasGlobais.length === 0) {
        const nomeArquivoJson = `${NOTICIAS_JSON_URL_BASE}_${idiomaAtual}.json`;
        try {
            const response = await fetch(`${nomeArquivoJson}?v=${Date.now()}`);
            if (!response.ok) {
                throw new Error(textos[idiomaAtual].erroCarregar);
            }
            noticiasGlobais = await response.json();
        } catch (error) {
            document.getElementById('container-noticias').innerHTML = `<p class="sem-noticias">${error.message}</p>`;
            console.error('Erro:', error);
            return;
        }
    }

    const noticiasParaExibir = noticiasGlobais.filter(noticia => {
        return categoriaFiltrar === 'geral' || noticia.categoria === categoriaFiltrar;
    });

    noticiasFiltradasPesquisa = noticiasParaExibir;

    const indiceInicio = (paginaAtual - 1) * noticiasPorPagina;
    const indiceFim = indiceInicio + noticiasPorPagina;
    const noticiasPagina = noticiasParaExibir.slice(indiceInicio, indiceFim);

    renderizarNoticias(noticiasPagina, categoriaFiltrar);
    atualizarPaginacao(noticiasParaExibir);
}

function pesquisarNoticias() {
    const termoPesquisa = document.getElementById('barra-pesquisa').value.toLowerCase();
    
    const resultados = noticiasGlobais.filter(noticia => {
        const titulo = noticia.titulo.toLowerCase();
        const conteudo = noticia.conteudo.toLowerCase();
        const tags = noticia.tags ? noticia.tags.join(' ').toLowerCase() : '';

        return titulo.includes(termoPesquisa) ||
               conteudo.includes(termoPesquisa) ||
               tags.includes(termoPesquisa);
    });

    noticiasFiltradasPesquisa = resultados;
    paginaAtual = 1;

    const indiceInicio = (paginaAtual - 1) * noticiasPorPagina;
    const indiceFim = indiceInicio + noticiasPorPagina;
    const noticiasParaExibir = resultados.slice(indiceInicio, indiceFim);

    renderizarNoticias(noticiasParaExibir, 'Resultados da Pesquisa');
    atualizarPaginacao(resultados);
}

function mudarPagina(passo) {
    const proximaPagina = paginaAtual + passo;
    if (proximaPagina > 0) {
        paginaAtual = proximaPagina;
        
        const indiceInicio = (paginaAtual - 1) * noticiasPorPagina;
        const indiceFim = indiceInicio + noticiasPorPagina;
        const noticiasParaExibir = noticiasFiltradasPesquisa.slice(indiceInicio, indiceFim);
        
        renderizarNoticias(noticiasParaExibir, 'Resultados da Paginação');
        atualizarPaginacao(noticiasFiltradasPesquisa);
    }
}

async function carregarNoticiaCompleta() {
    const urlParams = new URLSearchParams(window.location.search);
    const noticiaId = urlParams.get('id');
    const lang = urlParams.get('lang') || 'pt';

    idiomaAtual = lang;
    atualizarTextos();

    if (!noticiaId) {
        window.location.href = 'index.html';
        return;
    }
    
    const nomeArquivoJson = `${NOTICIAS_JSON_URL_BASE}_${lang}.json`;

    try {
        const response = await fetch(nomeArquivoJson);
        if (!response.ok) {
            throw new Error(textos[lang].erroCarregar);
        }
        const noticias = await response.json();
        const noticia = noticias.find(n => n.id == noticiaId);

        if (noticia) {
            document.getElementById('titulo-noticia').textContent = noticia.titulo;
            document.getElementById('meta-noticia').textContent = `${textos[lang].publicadoEm} ${noticia.data}`;
            document.getElementById('imagem-noticia').src = noticia.imagem;
            
            const conteudoFormatado = noticia.conteudo.replace(/\n/g, '<br>');
            document.getElementById('conteudo-noticia').innerHTML = conteudoFormatado;

            document.title = noticia.titulo;
        } else {
            document.getElementById('conteudo-noticia').textContent = textos[lang].noticiaNaoEncontrada;
            document.title = textos[lang].noticiaNaoEncontrada;
        }
    } catch (error) {
        document.getElementById('conteudo-noticia').textContent = `${textos[lang].erroCarregar}: ${error.message}`;
        console.error('Erro:', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    let idiomaSalvo = localStorage.getItem('idioma');

    if (!idiomaSalvo) {
        const idiomaNavegador = navigator.language || navigator.userLanguage;
        if (idiomaNavegador && idiomaNavegador.startsWith('en')) {
            idiomaSalvo = 'en';
        } else {
            idiomaSalvo = 'pt';
        }
    }
    idiomaAtual = idiomaSalvo;

    if (document.getElementById('container-noticias')) {
        atualizarTextos();
        carregarNoticias();
    }
    else if (document.querySelector('.noticia-completa')) {
        carregarNoticiaCompleta();
    }
});