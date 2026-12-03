const questions = require('./_questions');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok:false, error:'Méthode non autorisée.' });
  try {
    const { full_name, email, phone, education, answers } = req.body || {};
    if (typeof full_name !== 'string' || full_name.trim().length < 2 || full_name.length > 120)
      return res.status(400).json({ok:false,error:'Nom complet invalide.'});
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190)
      return res.status(400).json({ok:false,error:'Adresse e-mail invalide.'});
    if (typeof phone !== 'string' || phone.trim().length < 5 || phone.length > 40)
      return res.status(400).json({ok:false,error:'Numéro de téléphone invalide.'});
    if (typeof education !== 'string' || education.length > 100)
      return res.status(400).json({ok:false,error:'Niveau d’études invalide.'});
    if (!Array.isArray(answers) || answers.length !== questions.length)
      return res.status(400).json({ok:false,error:'Réponses incomplètes ou invalides.'});
    for (let i=0;i<answers.length;i++) {
      if (answers[i] !== null && (!Number.isInteger(answers[i]) || answers[i] < 0 || answers[i] >= questions[i][1].length))
        return res.status(400).json({ok:false,error:'Une réponse est invalide.'});
    }
    const score = answers.reduce((sum, answer, i) => sum + (answer === questions[i][2] ? 5 : 0), 0);
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('Configuration de la base de données manquante.');
    const response = await fetch(`${url}/rest/v1/candidates`, {
      method:'POST',
      headers:{
        'apikey':key, 'Authorization':`Bearer ${key}`,
        'Content-Type':'application/json', 'Prefer':'return=minimal'
      },
      body:JSON.stringify({
        full_name:full_name.trim(), email:email.trim().toLowerCase(),
        phone:phone.trim(), education, answers_json:answers,
        score, total_questions:questions.length
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Supabase insert error:', detail);
      throw new Error('Enregistrement impossible pour le moment.');
    }
    return res.status(201).json({ok:true});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ok:false,error:error.message || 'Erreur serveur.'});
  }
};

