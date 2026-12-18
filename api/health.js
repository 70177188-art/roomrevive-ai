export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const spaceUrl = (process.env.HF_SPACE_URL || '').trim().replace(/\/+$/, '');
  const aiConfigured = Boolean(spaceUrl);

  return res.status(200).json({
    aiConfigured,
    mode: aiConfigured ? 'huggingface-space' : 'demo-mode',
    model: 'Vaneeza090706/roomrevive-interior-lora',
    hasToken: Boolean((process.env.HF_TOKEN || '').trim()),
  });
}
