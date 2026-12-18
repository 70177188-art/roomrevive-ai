export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cfAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const cfApiToken = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
  const hfSpaceUrl = (process.env.HF_SPACE_URL || '').trim().replace(/\/+$/, '');

  const cloudflareReady = Boolean(cfAccountId && cfApiToken);
  const hfReady = Boolean(hfSpaceUrl);
  const aiConfigured = cloudflareReady || hfReady;

  let provider = 'demo-mode';
  let model = 'Simulated Prototype';

  if (cloudflareReady) {
    provider = 'cloudflare-workers-ai';
    model = 'Cloudflare Workers AI (SD 1.5 Img2Img + Llama Vision)';
  } else if (hfReady) {
    provider = 'huggingface-space';
    model = 'Vaneeza090706/roomrevive-interior-lora';
  }

  return res.status(200).json({
    aiConfigured,
    mode: provider,
    provider,
    model,
  });
}
