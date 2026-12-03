NAJK_SOFT — VERSION VERCEL
==========================

Cette version remplace les pages PHP/MySQL par :
- pages statiques HTML/CSS/JavaScript hébergées sur Vercel ;
- fonctions API Node.js dans /api ;
- base de données Supabase (PostgreSQL).

FICHIERS
- index.html : formulaire et questionnaire candidat
- style.css, script.js : interface et logique navigateur
- admin.html : tableau de bord administrateur
- api/submit.js : validation, correction côté serveur et enregistrement
- api/admin.js : accès administrateur et export CSV
- api/_questions.js : questions et bonnes réponses conservées côté serveur
- supabase-schema.sql : structure de la base de données
- vercel.json : configuration Vercel

ÉTAPES DE DÉPLOIEMENT
1. Créez un projet Supabase.
2. Dans Supabase > SQL Editor, exécutez le contenu de supabase-schema.sql.
3. Dans Supabase > Project Settings > API, récupérez Project URL et service_role key.
   IMPORTANT : la service_role key est secrète. Ne la mettez jamais dans index.html,
   script.js, Git public ou dans une variable VITE_/NEXT_PUBLIC_.
4. Déposez ce dossier dans un dépôt GitHub, puis importez le dépôt dans Vercel.
5. Dans Vercel > Project > Settings > Environment Variables, ajoutez :
   SUPABASE_URL = URL du projet Supabase
   SUPABASE_SERVICE_ROLE_KEY = clé service_role de Supabase
   ADMIN_PASSWORD = un mot de passe long, unique et difficile à deviner
6. Redéployez le projet après l'ajout des variables.
7. Testez la page candidat : votre-projet.vercel.app/
8. Testez l'administration : votre-projet.vercel.app/admin.html

IMPORTANT AVANT DE PARTAGER AUX CANDIDATS
- Remplacez ADMIN_PASSWORD par un secret fort.
- Ne partagez jamais la clé service_role.
- Faites un test complet avec une candidature fictive puis vérifiez l'administration.
- Les réponses correctes et le calcul de la note sont côté serveur ; le navigateur ne peut
  plus choisir directement le score.
- L'API admin utilise un mot de passe simple en Bearer token. Pour un recrutement à grande
  échelle ou des données sensibles, remplacez cela par une authentification Supabase Auth
  avec comptes individuels et protections anti-abus.
- Ajoutez une politique de confidentialité et ne collectez que les données nécessaires.

DÉPENDANCES
Aucune dépendance npm externe. Les fonctions utilisent fetch intégré à Node.js.
Le runtime Vercel doit prendre en charge Node.js 20 ou supérieur.

NOTE
Les anciens fichiers PHP/MySQL du ZIP NAJK_SOFT_Recrutement ne sont pas déployables tels
quels sur Vercel. Cette archive est la version migrée pour Vercel.
