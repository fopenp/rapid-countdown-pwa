let lingua = navigator.language || navigator.userLanguage;
console.log(`Lingua rilevata: ${lingua}`);
if (lingua == "it-IT" || lingua == "it-CH" || lingua == "it")
    lingua = "it";
else
    lingua = "en";

let Globali = {
    versione: 1,  // Versione del JSON
    timers: [],
    suonoVolte: 3  // Quante volte deve suonare il suono.
}

let countdownMostra = "";  // "" => non mostrare nulla, altrimenti mostra la stringa (ad es. "02:30") per 5 secondi, dopodiche' (se l'utente clicca o non clicca sul bottone della pausa) viene cancellato.
let listaTimeoutsCountdown = [];  // Lista dei timeouts dei countdown (ce ne deve essere 1 per volta)
let countdownIntervalId = -1;  // L'ID della setInterval (che scatta ogni secondo)
let countdownSecondi = 0;  // Numero di secondi attuali (comprensivi di minuti)
let countdownInPausa = false;  // false => il tempo scorre ; true => il tempo e' stato messo in pausa.


function salvaSulloStorage() {
    const json = JSON.stringify(Globali);
    localStorage.setItem("Globali", json);
    console.log("Impostazioni globali salvate nello storage locale.");
}

function caricaDalloStorage() {
    const json = localStorage.getItem("Globali");
    if (json === null) {
        console.log("Impostazioni globali non trovate nello storage locale.");
        return;
    }
    let obj = JSON.parse(json);
    Globali = obj;
    console.log("Impostazioni globali caricate dallo storage locale.");
}

let barraNavId = 0;  // 0 => countdown ; 1 => impostazioni ; 2 => crediti

let _barraNavPassaAlId_attuale = "";
let _barraNavPassaAlId_successivo = "";

function barraNavPassaAlId(id) {
    if (barraNavId === id)
        return;

    let attuale = "";
    let successivo = "";

    if (barraNavId === 0) {
        attuale = "countdown";
    }
    else if (barraNavId === 1) {
        attuale = "impostazioni";
    }
    else if (barraNavId === 2) {
        attuale = "crediti";
    }

    if (id === 0) {
        successivo = "countdown";
    }
    else if (id === 1) {
        successivo = "impostazioni";
    }
    else if (id === 2) {
        successivo = "crediti";
    }

    _barraNavPassaAlId_attuale = attuale;
    _barraNavPassaAlId_successivo = successivo;

    // Se il nuovo ID e' piu' grande, fare uno scroll a destra;
    // altrimenti, se l'ID e' piu' piccolo, fare uno scroll a sinistra.
    if (id > barraNavId) {
        document.getElementById(successivo).classList.remove("trnsTransformOpacity");
        document.getElementById(successivo).classList.remove("staiASx");
        document.getElementById(successivo).classList.add("staiADx");
        // document.getElementById(successivo).classList.remove("nodisplay");
        document.getElementById(attuale).classList.add("staiASx");
        document.getElementById(successivo).inert = false;
        const prom1 = new Promise((risolta, rifiutata) => {
            setTimeout(() => {
                document.getElementById(successivo).classList.add("trnsTransformOpacity");
                document.getElementById(successivo).classList.remove("opacity0");
        
                const prom2 = new Promise((risolta, rifiutata) => {
                    setTimeout(() => {
                        document.getElementById(_barraNavPassaAlId_successivo).classList.remove("staiADx");
                        document.getElementById(_barraNavPassaAlId_attuale).classList.add("opacity0");
                        document.getElementById(_barraNavPassaAlId_attuale).inert = true;
                    }, 50);
                });
            }, 50);
        });
    }
    else {
        document.getElementById(successivo).classList.remove("trnsTransformOpacity");
        document.getElementById(successivo).classList.remove("staiADx");
        document.getElementById(successivo).classList.add("staiASx");
        // document.getElementById(successivo).classList.remove("nodisplay");
        document.getElementById(attuale).classList.add("staiADx");
        document.getElementById(successivo).inert = false;
        const prom1 = new Promise((risolta, rifiutata) => {
            setTimeout(() => {
                document.getElementById(successivo).classList.add("trnsTransformOpacity");
                document.getElementById(successivo).classList.remove("opacity0");
        
                const prom2 = new Promise((risolta, rifiutata) => {
                    setTimeout(() => {
                        document.getElementById(_barraNavPassaAlId_successivo).classList.remove("staiASx");
                        document.getElementById(_barraNavPassaAlId_attuale).classList.add("opacity0");
                        document.getElementById(_barraNavPassaAlId_attuale).inert = true;
                    }, 50);
                });
            }, 50);
        });
    }

    barraNavId = id;
}

function btnCountdown() {
    console.log("Premuto il bottone Countdown");

    if (barraNavId === 0)
        return;


    document.getElementById("divCountdown").style.opacity = "1.0"
    document.getElementById("divCountdown").style.backgroundColor = "#353535";
    document.getElementById("divImpostazioni").style.opacity = "0.4"
    document.getElementById("divImpostazioni").style.backgroundColor = "unset";

    barraNavPassaAlId(0);
}

function btnImpostazioni() {
    console.log("Premuto il bottone Impostazioni");

    if (barraNavId === 2)
        return;
    
    document.getElementById("divCountdown").style.opacity = "0.4"
    document.getElementById("divCountdown").style.backgroundColor = "unset";
    document.getElementById("divImpostazioni").style.opacity = "1.0"
    document.getElementById("divImpostazioni").style.backgroundColor = "#353535";

    barraNavPassaAlId(1);
}

function processaTouchMove(ev) {
    console.log("touchmove");
}

function aggiungiEventiTouch() {
    const countdown = document.getElementById("countdown");
    countdown.addEventListener("touchmove", processaTouchMove, false);
}

function inizializzaTimers() {
    if (Globali.timers.length <= 0) {
        // Caricare i timers di default
        Globali.timers.push("02:00");
        Globali.timers.push("00:30");
    }
    aggiornaTimers();
}

function aggiornaTimers() {
    // Caricare i timers di default
    let divtimers = document.getElementById("divTimers");
    divtimers.innerHTML = "";
    let n = 0;
    let eldiv = null;

    for(n = 0; n < Globali.timers.length; n++) {
        eldiv = document.createElement("div");
        eldiv.id = "lTimer" + n;
        eldiv.classList = "lTimer flexRowCentroNoWrap";
        eldiv.innerHTML = `
            <div class="spaziatoreTraTimerEBtn"></div>
            <button id="cancTimer${n}" class="btnNuovoTimer" onclick="cancellaTimer(${n});">🗑</button>
            <div class="spaziatoreTraTimerEBtn"></div>
            <input id="inTimer${n}" class="inputTimer" type="time" value="${Globali.timers[n]}" onchange="cambiaTimer(${n});">
            <div class="spaziatoreTraTimerEBtn"></div>
            <button id="nuovoTimer${n}" class="btnNuovoTimer" onclick="proponiNuovoTimer('inTimer${n}');">🔼</button>
            <div class="spaziatoreTraTimerEBtn"></div>
        `;
        divtimers.appendChild(eldiv);
    }

    // Caricare il bottone + per permettere all'utente di aggiungere un timer
    eldiv = document.createElement("div");
    eldiv.id = "lTimerAgg";
    eldiv.classList = "lTimer flexRowCentroNoWrap";
    eldiv.innerHTML = `
        <div id="lAggTimer" class="flexRowCentroNoWrap">
            <div class="divAggTimer">
                <button id="btnAggTimer" onclick="aggiungiTimer();">➕</button>
            </div>
        </div>
    `;
    divtimers.appendChild(eldiv);
}

function proponiNuovoTimer(stridtimer) {
    let strnuovotimer = document.getElementById(stridtimer).value;

    // Disattivare i timer precedenti
    for (i = 0; i < listaTimeoutsCountdown.length; i++) {
        window.clearTimeout(listaTimeoutsCountdown[i]);
    }
    listaTimeoutsCountdown = [];

    // Preparare un nuovo timer
    countdownMostra = strnuovotimer;
    let timeoutid = window.setTimeout(ripristinaTimerVecchio, 5000);

    // Mostrare il timer
    let divtimer = document.getElementById("divTimer");
    divtimer.innerText = countdownMostra;
}

function ripristinaTimerVecchio() {
    countdownMostra = "";
    countdownMostraMSec = -1;
    aggiornaTempo();
}

function sottraiUnSecondo() {
    console.debug("sottraiUnSecondo()");

    if (countdownMostra != "") {
        return;
    }

    if (countdownInPausa) {
        return;
    }
    countdownSecondi = countdownSecondi - 1;
    if (countdownSecondi <= 0) {
        countdownSecondi = 0;
        fineDelTempo();
        window.clearInterval(countdownIntervalId);
        countdownIntervalId = -1;
    }
    aggiornaTempo();
}

function fineDelTempo() {
    // Riprodurre un suono
    riproduciSuono();
}

function convertiTestoInSecondi(strtestoin) {
    let [m, s] = strtestoin.split(":").map(Number);
    let ris = (m * 60) + s;
    if (isNaN(ris) || (ris < 0)) {
        return 0;
    }
    return ris;
}

function aggiornaTempo() {
    if (countdownMostra != "") {
        return;
    }

    let divtimer = document.getElementById("divTimer");
    let min = 0;
    let sec = 0;
    sec = countdownSecondi;
    for (; sec >= 60;) {
        sec = sec - 60;
        min = min + 1;
    }
    let tempo = ((min >= 0) && (min <= 9) ? "0" : "") + min + ":" + ((sec >= 0) && (sec <= 9) ? "0" : "") + sec;
    divtimer.innerText = tempo;
    console.debug("tempo: " + tempo);
}

function premutoPausa() {
    countdownInPausa = !countdownInPausa;
    console.debug("countdownInPausa: " + countdownInPausa);

    if (countdownMostra != "") {
        countdownSecondi = convertiTestoInSecondi(countdownMostra);
        countdownMostra = "";
        if (countdownInPausa) {
            window.clearInterval(countdownIntervalId);
            countdownIntervalId = -1;
        }
        countdownInPausa = false;
    }

    if (countdownInPausa) {
        // Inserita la pausa
        window.clearInterval(countdownIntervalId);
        countdownIntervalId = -1;
    }
    else {
        // Tolta la pausa
        countdownIntervalId = window.setInterval(sottraiUnSecondo, 1000);
    }
}

function cancellaTimer(numidtimer) {
    Globali.timers.splice(numidtimer, 1);
    // console.debug("Nuovo Globali.timers: " + Globali.timers);
    aggiornaTimers();
    salvaSulloStorage();
}

function _riprSuono1() {
    document.getElementById("suono1").currentTime = 0;
    document.getElementById("suono1").play();
}

function riproduciSuono1(ritardoms) {
    window.setTimeout(_riprSuono1, ritardoms);
}

function riproduciSuono() {
    for (i = 0; i < Globali.suonoVolte; i++) {
        riproduciSuono1(i * 1000);
    }
}

function aggiungiTimer() {
    Globali.timers.push("00:05");
    aggiornaTimers();
    salvaSulloStorage();
}

function aggiornaNumAvvisiSonori() {
    let numavvisisonori = document.getElementById("numAvvisiSonori");
    numavvisisonori.value = Globali.suonoVolte;
}

function cambiaNumAvvisiSonori() {
    let numavvisisonori = document.getElementById("numAvvisiSonori");
    let volte = numavvisisonori.value;

    // console.debug("volte: " + volte);

    if (isNaN(volte) || (volte == "")) {
        return;
    }

    if ((volte >= 0) && (volte <= 20)) {
        Globali.suonoVolte = volte;
        console.debug("Cambiato Globali.suonoVolte: " + Globali.suonoVolte);
    }

    salvaSulloStorage();
}

function cambiaTimer(numidtimer) {
    Globali.timers[numidtimer] = document.getElementById("inTimer" + numidtimer).value;
    console.debug("Globali.timers: " + Globali.timers);
    salvaSulloStorage();
}
