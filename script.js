const questions = [["Qu'est-ce que l'informatique ?", ["La science du traitement de l'information par des moyens automatiques", "Un réseau social", "Une marque d'ordinateur", "Un jeu vidéo"], 0], ["Lequel de ces appareils est un ordinateur ?", ["Une lampe", "Un ordinateur portable", "Une chaise", "Un ventilateur"], 1], ["Que désigne le mot « matériel » (hardware) ?", ["Les applications", "Les composants physiques d'un appareil", "Les sites Internet", "Les mots de passe"], 1], ["Que désigne le mot « logiciel » (software) ?", ["Les composants physiques", "Les câbles", "Les programmes et applications", "L'écran"], 2], ["À quoi sert principalement un clavier ?", ["À saisir du texte et des commandes", "À imprimer", "À afficher des images", "À diffuser le Wi-Fi"], 0], ["À quoi sert une souris d'ordinateur ?", ["À stocker les fichiers", "À déplacer le pointeur et sélectionner", "À augmenter la mémoire", "À recharger l'ordinateur"], 1], ["Quel composant exécute les instructions et traite les calculs ?", ["Le haut-parleur", "Le clavier", "Le processeur (CPU)", "La webcam"], 2], ["À quoi sert principalement la mémoire RAM ?", ["À conserver les fichiers même après extinction", "À garder temporairement les données utilisées", "À imprimer les documents", "À connecter l'ordinateur à Internet"], 1], ["Qu'est-ce qu'un système d'exploitation ?", ["Un câble informatique", "Un programme de dessin uniquement", "Le logiciel principal qui gère l'appareil", "Un moteur de recherche"], 2], ["Lequel est un système d'exploitation ?", ["Windows", "WhatsApp", "YouTube", "Google Chrome"], 0], ["À quoi sert un logiciel de traitement de texte comme Word ?", ["À rédiger des documents", "À réparer l'écran", "À créer une adresse IP", "À augmenter le volume"], 0], ["Qu'est-ce qu'Internet ?", ["Un seul ordinateur", "Un réseau mondial d'appareils connectés", "Un logiciel de musique", "Un type de clavier"], 1], ["À quoi sert un moteur de recherche comme Google ?", ["À rechercher des informations sur le Web", "À éteindre un ordinateur", "À imprimer des photos", "À remplacer le système d'exploitation"], 0], ["Que permet une adresse e-mail ?", ["D'identifier une maison", "D'envoyer et recevoir des messages électroniques", "De réparer un téléphone", "De mesurer la vitesse"], 1], ["Que faire si un inconnu envoie un lien qui semble suspect ?", ["Cliquer immédiatement", "Envoyer son mot de passe", "Ne pas cliquer et vérifier la source", "Le transférer à tout le monde"], 2], ["Pourquoi utiliser un mot de passe difficile à deviner ?", ["Pour protéger ses comptes", "Pour accélérer Internet", "Pour augmenter la mémoire", "Pour améliorer l'écran"], 0], ["Un fichier est…", ["Un espace physique", "Un ensemble de données enregistré sous un nom", "Un câble", "Un type de souris"], 1], ["Un dossier informatique sert principalement à…", ["Classer et organiser des fichiers", "Charger la batterie", "Naviguer sur Internet", "Éteindre l'écran"], 0], ["Que signifie « télécharger » un fichier ?", ["L'envoyer de son appareil vers Internet", "Recevoir/copier un fichier depuis Internet ou un serveur vers son appareil", "Supprimer un fichier", "Renommer un dossier"], 1], ["Si vous ne savez pas utiliser un logiciel, quelle est la meilleure réaction ?", ["Abandonner immédiatement", "Faire des essais dangereux", "Chercher une documentation fiable et demander de l'aide", "Supprimer l'ordinateur"], 2]];
const form = document.getElementById('candidateForm');
const intro = document.getElementById('intro');
const test = document.getElementById('test');
const done = document.getElementById('done');
const qbox = document.getElementById('questions');
const bar = document.getElementById('bar');
const timerEl = document.getElementById('timer');
let seconds = 1800, timer = null, sent = false;
document.getElementById('year').textContent = new Date().getFullYear();
questions.forEach((q, i) => {
  const wrap = document.createElement('div'); wrap.className = 'question';
  const title = document.createElement('p'); title.textContent = `${i + 1}. ${q[0]}`; wrap.appendChild(title);
  q[1].forEach((choice, j) => {
    const label = document.createElement('label'); label.className = 'option';
    const radio = document.createElement('input'); radio.type = 'radio'; radio.name = `q${i}`; radio.value = j;
    radio.addEventListener('change', updateProgress);
    const text = document.createElement('span'); text.textContent = choice;
    label.append(radio, text); wrap.appendChild(label);
  }); qbox.appendChild(wrap);
});
function updateProgress() {
  const count = document.querySelectorAll('#quizForm input:checked').length;
  bar.style.width = `${count / questions.length * 100}%`;
  document.getElementById('progressLabel').textContent = `${count} / ${questions.length} réponses`;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  intro.classList.add('hidden'); test.classList.remove('hidden'); window.scrollTo(0, 0);
  timer = setInterval(() => {
    seconds--; timerEl.textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
    if (seconds <= 0) finishQuiz(true);
  }, 1000);
});
document.getElementById('quizForm').addEventListener('submit', e => {
  e.preventDefault();
  const unanswered = questions.length - document.querySelectorAll('#quizForm input:checked').length;
  if (unanswered && !confirm(`Il reste ${unanswered} question(s) sans réponse. Terminer quand même ?`)) return;
  finishQuiz(false);
});
async function finishQuiz(timeUp) {
  if (sent) return;
  sent = true; clearInterval(timer);
  const answers = questions.map((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    return selected ? Number(selected.value) : null;
  });
  const submitButton = document.getElementById('submitBtn');
  submitButton.disabled = true;
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        full_name: form.elements.full_name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        education: form.elements.education.value,
        answers
      })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || 'Envoi impossible.');
    test.classList.add('hidden'); done.classList.remove('hidden');
    document.getElementById('scoreText').textContent =
      'Votre candidature a bien été transmise à NAJK_SOFT.' +
      (timeUp ? ' Le temps imparti était écoulé.' : '');
    done.querySelector('.notice').textContent =
      'Merci. Vos réponses ont été enregistrées. Notre équipe examinera votre candidature et vous contactera si votre profil est retenu.';
    window.scrollTo(0, 0);
  } catch (error) {
    sent = false; submitButton.disabled = false;
    alert(error.message + ' Vérifiez votre connexion et réessayez.');
  }
}

