const crypto = require('crypto');
const readline = require('readline/promises');

const { stdin: input, stdout: output } = require('process');

class NO {
    constructor(ocorrencia) {
        this.ocorrencia = ocorrencia
        this.esquerda = null
        this.direita = null
    }
}

class ArvoreID {
    constructor(){
        this.raiz = null
    }

    insert(ocorrencia) {
        const novo = new NO(ocorrencia)

        if (this.raiz === null) {
            this.raiz = novo;
            return;
        }

        let atual = this.raiz;

        while (true) {
            if (ocorrencia.id < atual.ocorrencia.id){
                if (atual.esquerda === null) {
                    atual.esquerda = novo
                    return;
                }
                let atual = atual.esquerda  
            } else {
                if (atual.direita === null) {
                    atual.direito = novo
                    return;
                }
                let atual = atual.direita;
            }
        }
    }

    search(id_){
        let atual = self.raiz;

        while (atual){
            if (id_ == atual.ocorrencia.id){
                return atual.ocorrencia
            } else if (id_  < atual.ocorrencia.id){
                atual = atual.esquerda
            } else {
                atual = atual.direita
            }
        }
        return null;
    }
}

class MinHeap {
    constructor() {
        this.data = []
    }
    size() {
        return this.data.length;
    }
    _compara(a, b) {
        if (a[0] !== b[0]) return a[0] - b[0];
        return a[1] - b[1]
    }
    push(item) {
        this.data.push(item);
        this._bubbleUp(this.data.length - 1)
    }
    pop() {
        const topo = this.data[0];
        const ultimo = this.data.pop();

        if (this.data.length > 0){
            this.data[0] = ultimo;
            this._bubbleDown(0)
        }
        return topo;
    }
    _bubbleUp(idx){
        while(idx > 0){
            const pai = Math.floor((idx - 1) / 2)
            if (this._compara(this.data[idx], this.data[pai]) < 0){
                [this.data[idx], this.data[pai]] = [this.data[pai], this.data[idx]];
                idx = pai;
            } else {
                break;
            }
        }
    }
    _bubbleDown(idx) {
        const n = this.data.length;

        while (true) {
            const esq = 2 * idx + 1;
            const dir = 2 * idx + 2;
            let menor = idx;

            if (esq < n && this._compara(this.data[esq], this.data[menor]) < 0) menor = esq;
            if (dir < n && this._compara(this.data[dir], this.data[menor]) < 0) menor = dir;

            if (menor === idx) break;

            [this.data[idx], this.data[menor]] = [this.data[menor], this.data[idx]];
            idx = menor;
        }
    }
}

const heap_prioridades = new MinHeap()
const fila_ocorrencias = []
const ocorrencia_lista = []
const ocorrencia_lista_aberta = []
const ocorrencia_lista_fechada = []
const arvore_ids = new ArvoreID()
const historico_acoes = []
const indice_nome = []
const indice_tipo = []
const ordem_chegada_counter = 0

function gerar_id(){
    return crypto.randomUUID().replace(/-/g, '').slice(0, 8);
}

function cadastrar_ocorrencia(ocorrencias_lista, ocorrencias_lista_aberta, novaInsercao){
    ocorrencias_lista.push(novaInsercao)
    ocorrencias_lista_aberta.push(novaInsercao)
    arvore_ids.insert(novaInsercao)
    historico_acoes.append({
        'acoes': 'cadastrar',
        'ocorrencia': { ...novaInsercao}
    })
}

function listar_ocorrencias(){
    console.log("Lista de todas as ocorrencias: ")

    if (ocorrencia_lista.length === 0) {
        console.log("Nenhuma ocorrencia cadastrada.")
        return;
    }
    for(let o of ocorrencia_lista){
        console.log(`ID: ${o.id} |
                    Nome: ${o.nome} | 
                    Tipo: ${o.tipo} |
                    Descricao: ${o.descricao} |
                    Prioridade: ${o.prioridade} |
                    Ordem chegada: ${o.ordem_chegada} |
                    Status: ${o.status} `)
    }
}

function listar_ocorrencias_abertas(){
    console.log("Lista de ocorrencias abertas:")
    if (ocorrencias_lista_aberta.length === 0){
        console.log("Nenhuma ocorrencia aberta cadastrada.")
        return;
    }
    for (const o of ocorrencias_lista_aberta){
        console.log(`ID: ${o.id} |
                    Nome: ${o.nome} |
                    Tipo: ${o.tipo} |
                    Descricao: ${o.descricao} |
                    Prioridade: ${o.prioridade} |
                    Ordem chegada: ${o.ordem_chegada} |
                    Status: ${o.status}`)
    }
}

function listar_ocorrencias_fechadas(){
    console.log("Lista de ocorrencias fechadas")

    if (ocorrencia_lista_fechada.length === 0) {
        console.log("Nenhuma ocorrencia fechada.")
        return
    }
    for (let o of ocorrencia_lista_fechada){
        console.log(`ID: ${o.id} |
                    Nome: ${o.nome}
                    Tipo: ${o.tipo}
                    Descricao: ${o.descricao}
                    Prioridade: ${o.prioridade}
                    Ordem chegada: ${o.ordem_chegada}
                    Status: ${o.status}`)
    }
}
function encontrar_id(id_){
    for (let i = 0; i < ocorrencia_lista.length; i++){
        if (ocorrencia_lista[i].id === id_) return i
    }
    return null;
}

async function atender_proxima_ocorrencia(rl){
    console.log("Atender proxima ocorrencia (FIFO): ")

    if(ocorrencia_lista_aberta.lenth === 0){
        console.log("Nenhuma ocorrencia para atender.")
        return
    }
    let at = (await rl.question("Atender fila? (s ou n): ")).toLowerCase();

    if (at === "s"){
        fila_ocorrencias.push(ocorrencia_lista)
        const oc = fila_ocorrencias.shift()

        ocorrencia_lista_fechadas.push(oc);
        const idx = ocorrencia_lista_abertas.indexOf(oc);
        if (idx !== -1) ocorrencia_lista_abertas.splice(idx, 1)

        historico_acoes.push({
            acoes: 'atender_fila',
            ocorrencias: { ...oc},
            index: 0
        })

        console.log("ANTES --|.");

        console.log(
            `ID: ${oc.id} | ` +
            `${oc.nome} | ` +
            `${oc.tipo} | ` +
            `${oc.prioridade} ` +
            `${oc.ordem_chegada} ` +
            `${oc.status}`
        );

        oc.status = "Fechada";

        console.log("DEPOIS --|.")
        console.log("Ocorrencia atendida:")

        console.log(
            `ID: ${oc.id} |
            ${oc.nome} |
            ${oc.tipo} |
            ${oc.prioridade} |
            ${oc.ordem_chegada} |
            ${oc.status}`
        );
    }
}

function atender_ocorrencia_de_maior_prioridade(){
    if (heap_prioridades.size())
}

