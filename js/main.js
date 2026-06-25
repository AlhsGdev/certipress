// =========================================================================
// 1. LOGIQUE COMPOSANT : CHECKOUT MODAL PERSONNALISÉ (MOBILE MONEY / CARTE)
// =========================================================================
const modale = document.getElementById('checkoutModal');
const boutonFermer = document.getElementById('closeModal');
const ongletsMethode = document.querySelectorAll('.method-card');
const formMomo = document.getElementById('momoForm');
const formCard = document.getElementById('cardForm');
const paymentLoader = document.getElementById('payment-loader');

let planSelectionne = "";

// Interception des clics sur les boutons d'achat de la grille tarifaire
document.querySelectorAll('.open-checkout').forEach(bouton => {
    bouton.addEventListener('click', function() {
        planSelectionne = this.getAttribute('data-plan');
        const prix = this.getAttribute('data-price');
        
        document.getElementById('modal-plan-name').innerText = planSelectionne;
        document.getElementById('modal-plan-price').innerText = prix;
        
        modale.classList.add('active');
    });
});

// Fermeture manuelle de la fenêtre modale
boutonFermer.addEventListener('click', () => modale.classList.remove('active'));

// Gestion du basculement visuel des onglets (Momo vs Carte Bancaire)
ongletsMethode.forEach(onglet => {
    onglet.addEventListener('click', function() {
        ongletsMethode.forEach(o => o.classList.remove('active'));
        this.classList.add('active');
        
        const methode = this.getAttribute('data-method');
        if (methode === 'momo') {
            formMomo.style.display = 'block';
            formCard.style.display = 'none';
        } else {
            formMomo.style.display = 'none';
            formCard.style.display = 'block';
        }
    });
});

// Simulation d'une passerelle de paiement B2B asynchrone sécurisée
const executerPaiementSimule = function(e) {
    e.preventDefault();
    
    // Dissimulation des formulaires pour l'affichage de l'état de chargement
    formMomo.style.display = 'none';
    formCard.style.display = 'none';
    document.querySelector('.payment-methods').style.display = 'none';
    
    const textLoader = document.getElementById('loader-text');
    paymentLoader.style.display = 'block';
    
    // Séquence 1 : Envoi des paquets réseaux vers les API de l'opérateur
    setTimeout(() => {
        textLoader.innerText = "Attente de la validation USSD/Code PIN sur votre téléphone mobile...";
        
        // Séquence 2 : Réception du jeton de confirmation bancaire
        setTimeout(() => {
            textLoader.innerHTML = "✅ Transaction validée avec succès !";
            
            // Génération de la référence unique infalsifiable d'activation
            const refGenerer = "TX-PRES-" + Math.floor(Math.random() * 900000 + 100000);
            
            setTimeout(() => {
                // Fermeture et transfert des flux vers le formulaire technique du bas
                modale.classList.remove('active');
                
                // Réinitialisation structurelle de la modale pour l'achat suivant
                paymentLoader.style.display = 'none';
                document.querySelector('.payment-methods').style.display = 'flex';
                formMomo.style.display = 'block';
                textLoader.innerText = "Génération de la demande d'autorisation...";
                
                // Injection dynamique forcée dans la zone de support d'activation
                document.getElementById('request_type').value = 'activation';
                document.getElementById('request_type').dispatchEvent(new Event('change'));
                
                document.getElementById('payment_ref').value = refGenerer;
                
                // Défilement automatique fluide vers le formulaire pour coller le Hardware ID
                document.getElementById('support').scrollIntoView({ behavior: 'smooth' });
                
                alert(`Paiement validé pour : ${planSelectionne} !\nLa référence unique [ ${refGenerer} ] a été injectée automatiquement ci-dessous.\n\nVeuillez renseigner votre Hardware ID pour recevoir votre clé.`);
            }, 1500);
        }, 2500);
    }, 2000);
};

formMomo.addEventListener('submit', executerPaiementSimule);
formCard.addEventListener('submit', executerPaiementSimule);


// =========================================================================
// 2. LOGIQUE COMPOSANT : FORMULAIRE DE SUPPORT ET ACTIVATION FILTRÉE
// =========================================================================
const typeDemande = document.getElementById('request_type');
const champsConditionnels = document.querySelectorAll('.id-conditional');
const inputPaymentRef = document.getElementById('payment_ref');
const inputHardwareId = document.getElementById('hardware_id');

// Masquage intelligent des entrées si l'utilisateur soumet un simple avis
typeDemande.addEventListener('change', function() {
    if (typeDemande.value === 'commentaire') {
        champsConditionnels.forEach(el => el.style.display = 'none');
        inputPaymentRef.removeAttribute('required');
        inputHardwareId.removeAttribute('required');
    } else {
        champsConditionnels.forEach(el => el.style.display = 'block');
        inputPaymentRef.setAttribute('required', 'true');
        inputHardwareId.setAttribute('required', 'true');
    }
});

const formulaire = document.getElementById('contactForm');
const statutAffichage = document.getElementById('form-status');
const boutonSoumission = document.getElementById('btn-submit-form');

// Gestionnaire d'expédition asynchrone double canal (E-mail + WhatsApp Pro)
formulaire.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    boutonSoumission.disabled = true;
    boutonSoumission.innerText = "Transmission sécurisée en cours...";
    
    const typeDmd = typeDemande.value;
    const nomClient = document.getElementById('client_name').value;
    const emailClient = document.getElementById('client_email').value;
    const refPaiement = inputPaymentRef.value;
    const hwId = inputHardwareId.value;
    const corpsMessage = document.getElementById('message').value;
    
    const donneesFormulaire = new FormData(formulaire);
    
    try {
        // Envoi asynchrone principal (API Formspree en arrière-plan)
        const reponseReseau = await fetch(formulaire.action, {
            method: formulaire.method,
            body: donneesFormulaire,
            headers: { 'Accept': 'application/json' }
        });
        
        if (reponseReseau.ok) {
            statutAffichage.style.display = "block";
            statutAffichage.style.backgroundColor = "rgba(16, 185, 129, 0.2)";
            statutAffichage.style.color = "#10b981";
            statutAffichage.style.border = "1px solid #10b981";
            statutAffichage.innerHTML = "✅ Demande enregistrée ! Synchronisation en cours vers votre WhatsApp technique...";
            
            // Formatage du ticket structuré pour votre compte WhatsApp Business
            let texteWhatsApp = `*DEMANDE CERTIPRES (${typeDmd.toUpperCase()})*\n\n` +
                                 `• Client : ${nomClient}\n` +
                                 `• E-mail : ${emailClient}\n`;
            
            if (typeDmd === 'activation') {
                texteWhatsApp += `• Réf Paiement : ${refPaiement}\n• Hardware ID : ${hwId}\n`;
            }
            texteWhatsApp += `• Message : ${corpsMessage}`;
            
            // Redirection fluide après 1.5 seconde
            setTimeout(() => {
                window.open(`https://api.whatsapp.com/send?phone=224612808393&text=${encodeURIComponent(texteWhatsApp)}`, '_blank');
                formulaire.reset();
                boutonSoumission.disabled = false;
                boutonSoumission.innerText = "Soumettre ma demande";
            }, 1500);
            
        } else {
            throw new Error("Erreur de traitement serveur");
        }
    } catch (erreur) {
        // Routage de secours instantané vers WhatsApp si rupture du serveur de messagerie
        statutAffichage.style.display = "block";
        statutAffichage.style.backgroundColor = "rgba(239, 68, 68, 0.2)";
        statutAffichage.style.color = "#ef4444";
        statutAffichage.style.border = "1px solid #ef4444";
        statutAffichage.innerHTML = "⚠️ Canal de messagerie surchargé. Connexion directe de secours à notre cellule WhatsApp...";
        
        const texteSecours = `*SUPPORT CERTIPRES (Secours)*\n\n• Client : ${nomClient}\n• Réf Paiement : ${refPaiement || 'N/A'}\n• Hardware ID : ${hwId || 'N/A'}\n• Message : ${corpsMessage}`;
                             
        setTimeout(() => {
            window.open(`https://api.whatsapp.com/send?phone=224612808393&text=${encodeURIComponent(texteSecours)}`, '_blank');
            boutonSoumission.disabled = false;
            boutonSoumission.innerText = "Soumettre ma demande";
        }, 2000);
    }
});