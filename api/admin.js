module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ok:false,error:'Méthode non autorisée.'});
  const password = process.env.ADMIN_PASSWORD;
  const token = req.headers.authorization || '';
  if (!password) return res.status(500).json({ok:false,error:'Mot de passe administrateur non configuré.'});
  if (token !== `Bearer ${password}`) return res.status(401).json({ok:false,error:'Accès refusé.'});
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ok:false,error:'Base de données non configurée.'});
  try {
    const response = await fetch(`${url}/rest/v1/candidates?select=id,full_name,email,phone,education,score,total_questions,created_at&order=created_at.desc`, {
      headers:{'apikey':key,'Authorization':`Bearer ${key}`}
    });
    if (!response.ok) throw new Error('Impossible de charger les candidatures.');
    const rows = await response.json();
    if (req.query.export === 'csv') {
      const quote = v => `"${String(v ?? '').replace(/"/g,'""')}"`;
      const csv = ['ID,Nom complet,E-mail,Téléphone,Niveau,Score,Total,Date',
        ...rows.map(r => [r.id,r.full_name,r.email,r.phone,r.education,r.score,r.total_questions,r.created_at].map(quote).join(','))].join('\r\n');
      res.setHeader('Content-Type','text/csv; charset=utf-8');
      res.setHeader('Content-Disposition','attachment; filename="candidats_najksoft.csv"');
      return res.status(200).send('\uFEFF'+csv);
    }
    return res.status(200).json({ok:true,candidates:rows});
  } catch (e) {
    console.error(e);
    return res.status(500).json({ok:false,error:e.message});
  }
};

