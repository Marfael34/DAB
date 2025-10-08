// on va se crée une constante pour la clé du localstorage
const STORAGE_KEY ="dab_account"

// on crée des comptes par défaut 
let accounts = [
    {id:1, name: "Dupont", pin: "1234", balance: 500, history: []},
    {id:2, name: "Durand", pin: "0000", balance: 1500, history: []}
];

// chargement des données depuis le local storage
try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if(raw){
        accounts = JSON.parse(raw)
         // permet de transformet la chaine de caractère en tableau/objet
    }
} catch (e) {
    console.log("Erreur de parsing des donnée stockées" , e)
}

//Fonction pour enregistrer en locale storage 
function save(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts))
}

// REFERENCE DU DOM
// on récupère ici les élément HTML auquels on veut accéder depuis le js 
const accountSelect = document.getElementById("accountSelect");
const openLogin = document.getElementById("openLogin");
const session = document.getElementById("session");
const userName = document.getElementById("userName");
const userBalance = document.getElementById("userBalance");
const elHistory = document.getElementById("history");
const btnBalance = document.getElementById("btnBalance");
const btnWithdraw = document.getElementById("btnWithdraw");
const btnDeposit = document.getElementById("btnDeposit");
const btnLogout = document.getElementById("btnLogout");

// variable qui contient le compte actuellment connecté 
let current = null;

// FONCTION UI 
// méthode qui permet de remplire la liste selecte
function populate(){
    accountSelect.innerHTML = ''; // permet de vider la liste
    accounts.forEach(a => {
        const opt = document.createElement("option") // <option> </option>
        opt.value = a.id; // <option value ="1"></option>
        opt.textContent = ` ${a.name}  (${a.balance}€)` // <option value ="1">Dupont (500€) </option>
        // une fois que la balise a été construite, il faut l'inserer dans sont parent
        accountSelect.append(opt)
    })
}

populate();

// EVENEMENTS : actions utilisateur

//Connexion : on demande le pin via prompt()
openLogin.addEventListener("click",()=>{
    const id = accountSelect.value; // on récupère l'id de l'utilisateur 
    const acc = accounts.find(x => x.id == id );
    if(!acc) return alert("Compte introuvable")

    // on cree le prompet pour saisir le pin 
    const pin = prompt(`Entrez le PIN  pour ${acc.name} \n
        | (exercice : ${acc.pin})`)

    // on verifie si le pin est ok 
    if(pin === acc.pin){
        current = acc; // on garde la reference du compte connecté
        enterSession() // on appelle la fonction entersession pour afficher l'interface
    }else{
        alert("PIN incorrect")
    }
})

// enterSession : affichage de l'interface de l'utilisateur connecté 
function enterSession(){
    session.classList.remove("hidden"); // on supprime la classe hidden
    userName.textContent = current.name;
    userBalance.textContent = current.balance.toFixed(2) + "€";
    renderHistory()
}

// méthode pour voir le solde 
btnBalance.addEventListener("click", ()=>{
    if(!current) return alert("Aucun compte connecté")

    alert(`Solde: ${current.balance.toFixed(2)}€`)
})

// méthode pour retirer de l'argent 
btnWithdraw.addEventListener("click", ()=>{
    if(!current) return alert("Aucun compte connecté");
    const s = prompt("Montant à retirer (ex:50)");
    const v = Number(s); // convertir les resultats du prompt en integer
    // validation: present, positif, fond suffisant
    if(!v || v <= 0) return alert("Montant invalide");
    if(v > current.balance) return alert("Solde insufisant");

    // on met a jour le solde et l'historique 
    current.balance -= v; 
    current.history.unshift({ t: 'retrait', amount: -v, when: new Date().toISOString() });
    save();

    // on met a jour l'affichage 
    userBalance.textContent = current.balance.toFixed(2) + "€";
    renderHistory()
    alert("Retrait effectué avec succès")
})

// méthode pour ajouter de l'argent 
btnDeposit.addEventListener("click", ()=>{
    if(!current) return alert("Aucun compte connecté");
    const s = prompt("Montant à déposer (ex:50)");
    const v = Number(s); // convertir les resultats du prompt en integer
    // validation: present, positif
    if(!v || v <= 0) return alert("Montant invalide");

     // on met a jour le solde et l'historique 
    current.balance += v; 
    current.history.unshift({ t: 'dépot', amount: v, when: new Date().toISOString() });
    // on met a jour le locale storage
    save();

    // on met a jour l'affichage 
    userBalance.textContent = current.balance.toFixed(2) + "€";
    renderHistory() 
    alert("Dépot effectué avec succès")
})

// PARTIE AFFICHAGE HISTORIQUE 
// méthode pour afficher l'historique des transaction 
function renderHistory(){
    elHistory.innerHTML = ""; // on vide l'element ul 
    // ternaire
    const list = (current && current.history) ? current.history : [];
    //            condition1 et condition 2   ? (si vrai) : (sinon)

    if(list.length === 0){
        elHistory.innerHTML = "<li>Aucune opération effectué</li>"
        return 
    }
    // si j'ai des element dans mon tableau history on parcours les 10 premier élément 
    list.slice(0,10).map(tx => {
        // on doit creer un élément li 
        const li = document.createElement("li"); //<li></li>
        li.textContent = `${tx.t} : ${tx.amount}€ - (${new Date(tx.when).toLocaleString()})`
        // il faut injecter les li dans son parent 
        elHistory.append(li);
    })
 }

// méthode pour se déconnecter
btnLogout.addEventListener("click", () => {
    current = null;
    session.classList.add("hidden"); // on remet la classe hidden
})